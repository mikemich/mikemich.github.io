use anyhow::{Context, Result};
use std::collections::HashMap;
use std::path::Path;

/// Bit ordering for a signal
#[derive(Debug, Clone, PartialEq)]
pub enum ByteOrder {
    LittleEndian, // Intel byte order
    BigEndian,    // Motorola byte order
}

/// A single signal defined in a DBC message
#[derive(Debug, Clone)]
pub struct Signal {
    pub name: String,
    pub start_bit: u32,
    pub length: u32,
    pub byte_order: ByteOrder,
    pub is_signed: bool,
    pub scale: f64,
    pub offset: f64,
    pub min: f64,
    pub max: f64,
    pub unit: String,
}

impl Signal {
    /// Extract and decode this signal from a raw CAN frame payload
    pub fn decode(&self, data: &[u8]) -> f64 {
        let raw = self.extract_raw(data);
        let physical = raw as f64 * self.scale + self.offset;
        physical
    }

    fn extract_raw(&self, data: &[u8]) -> i64 {
        let mut value: u64 = 0;

        match self.byte_order {
            ByteOrder::LittleEndian => {
                for bit in 0..self.length {
                    let bit_pos = self.start_bit + bit;
                    let byte_idx = (bit_pos / 8) as usize;
                    let bit_idx = bit_pos % 8;
                    if byte_idx < data.len() {
                        let bit_val = ((data[byte_idx] >> bit_idx) & 1) as u64;
                        value |= bit_val << bit;
                    }
                }
            }
            ByteOrder::BigEndian => {
                // Motorola byte order — more complex bit numbering
                let mut bit_pos = self.start_bit;
                for bit in 0..self.length {
                    let byte_idx = (bit_pos / 8) as usize;
                    let bit_idx = 7 - (bit_pos % 8);
                    if byte_idx < data.len() {
                        let bit_val = ((data[byte_idx] >> bit_idx) & 1) as u64;
                        value |= bit_val << (self.length - 1 - bit);
                    }
                    // Advance to next bit in Motorola order
                    if bit_pos % 8 == 0 {
                        bit_pos += 15;
                    } else {
                        bit_pos -= 1;
                    }
                }
            }
        }

        // Sign extend if needed
        if self.is_signed {
            let sign_bit = 1u64 << (self.length - 1);
            if value & sign_bit != 0 {
                // Two's complement sign extension
                let mask = !((1u64 << self.length) - 1);
                return (value | mask) as i64;
            }
        }

        value as i64
    }
}

/// A CAN message definition from a DBC file
#[derive(Debug, Clone)]
pub struct Message {
    pub id: u32,
    pub name: String,
    pub signals: Vec<Signal>,
}

/// Loaded DBC database
pub struct Database {
    /// Map from CAN ID → message definition
    pub messages: HashMap<u32, Message>,
}

impl Database {
    pub fn load(path: &Path) -> Result<Self> {
        let content = std::fs::read_to_string(path)
            .with_context(|| format!("Cannot read DBC file: {}", path.display()))?;
        Self::parse(&content)
    }

    fn parse(input: &str) -> Result<Self> {
        let mut messages: HashMap<u32, Message> = HashMap::new();
        let mut current_msg: Option<Message> = None;

        for line in input.lines() {
            let line = line.trim();

            if line.starts_with("BO_ ") {
                // Save previous message
                if let Some(msg) = current_msg.take() {
                    messages.insert(msg.id, msg);
                }
                // BO_ <id> <name>: <dlc> <sender>
                let parts: Vec<&str> = line.splitn(4, ' ').collect();
                if parts.len() >= 4 {
                    let id: u32 = parts[1].parse().unwrap_or(0);
                    let name = parts[2].trim_end_matches(':').to_string();
                    current_msg = Some(Message { id, name, signals: vec![] });
                }
            } else if line.starts_with("SG_ ") {
                // SG_ <name> : <start_bit>|<length>@<byte_order><value_type> (<scale>,<offset>) [<min>|<max>] "<unit>"
                if let Some(msg) = current_msg.as_mut() {
                    if let Some(sig) = parse_signal(line) {
                        msg.signals.push(sig);
                    }
                }
            }
        }

        // Save last message
        if let Some(msg) = current_msg {
            messages.insert(msg.id, msg);
        }

        Ok(Database { messages })
    }

    pub fn lookup(&self, id: u32) -> Option<&Message> {
        self.messages.get(&id)
    }
}

fn parse_signal(line: &str) -> Option<Signal> {
    // Minimal parser — handles most common DBC variants
    // SG_ SpeedKph : 0|16@1+ (0.01,0) [0|300] "km/h" Vector__XXX
    let after_sg = line.strip_prefix("SG_")?.trim();
    let colon_pos = after_sg.find(':')?;
    let name = after_sg[..colon_pos].trim().to_string();
    let rest = after_sg[colon_pos + 1..].trim();

    // Parse "start|len@order+/-"
    let at_pos = rest.find('@')?;
    let bit_part = &rest[..at_pos];
    let bar_pos = bit_part.find('|')?;
    let start_bit: u32 = bit_part[..bar_pos].trim().parse().ok()?;
    let length: u32 = bit_part[bar_pos + 1..].trim().parse().ok()?;

    let after_at = &rest[at_pos + 1..];
    let byte_order = if after_at.starts_with('1') {
        ByteOrder::LittleEndian
    } else {
        ByteOrder::BigEndian
    };
    // The sign is the character right after the byte-order digit ("1+" / "0-"). Checking the whole rest
    // of the line also caught negative offsets like "(0.75,-40)" and decoded those signals as signed.
    let is_signed = after_at.as_bytes().get(1) == Some(&b'-');

    // Parse (scale,offset)
    let paren_start = rest.find('(')?;
    let paren_end = rest.find(')')?;
    let scale_offset = &rest[paren_start + 1..paren_end];
    let mut so = scale_offset.split(',');
    let scale: f64 = so.next()?.trim().parse().ok()?;
    let offset: f64 = so.next()?.trim().parse().ok()?;

    // Parse [min|max]
    let bracket_start = rest.find('[')?;
    let bracket_end = rest.find(']')?;
    let min_max = &rest[bracket_start + 1..bracket_end];
    let mut mm = min_max.split('|');
    let min: f64 = mm.next()?.trim().parse().ok()?;
    let max: f64 = mm.next()?.trim().parse().ok()?;

    // Parse "unit"
    let quote_start = rest.find('"')?;
    let quote_end = rest[quote_start + 1..].find('"')? + quote_start + 1;
    let unit = rest[quote_start + 1..quote_end].to_string();

    Some(Signal {
        name,
        start_bit,
        length,
        byte_order,
        is_signed,
        scale,
        offset,
        min,
        max,
        unit,
    })
}
