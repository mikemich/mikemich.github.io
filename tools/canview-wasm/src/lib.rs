//! canview in the browser: the DBC decoder from canview (github.com/mikemich/canview), unchanged,
//! plus its candump log format, exposed to JavaScript through a few plain `extern "C"` functions.
//!
//! No wasm-bindgen: JavaScript copies input into memory from `alloc`, calls a function, then reads the
//! JSON answer from `out_ptr()` / `out_len()`. Rebuild with `npm run build:canview`.

use std::cell::RefCell;
use std::fmt::Write;

/// canview's `src/dbc/mod.rs`, copied as-is into dbc_upstream.rs. Included here (rather than declared as
/// a module file) so the private `Database::parse` is reachable without editing the upstream code.
mod dbc {
    include!("dbc_upstream.rs");

    pub fn parse_str(input: &str) -> Result<Database> {
        Database::parse(input)
    }
}

struct Frame {
    t: f64,
    id: u32,
    extended: bool,
    data: Vec<u8>,
}

thread_local! {
    static DB: RefCell<Option<dbc::Database>> = RefCell::new(None);
    static LOG: RefCell<Vec<Frame>> = RefCell::new(Vec::new());
    static OUT: RefCell<String> = RefCell::new(String::new());
}

fn set_out(s: String) -> u32 {
    let len = s.len() as u32;
    OUT.with(|o| *o.borrow_mut() = s);
    len
}

unsafe fn input<'a>(ptr: *const u8, len: usize) -> &'a str {
    std::str::from_utf8(std::slice::from_raw_parts(ptr, len)).unwrap_or("")
}

fn json_str(out: &mut String, s: &str) {
    out.push('"');
    for c in s.chars() {
        match c {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            c if (c as u32) < 0x20 => {
                let _ = write!(out, "\\u{:04x}", c as u32);
            }
            c => out.push(c),
        }
    }
    out.push('"');
}

fn json_num(out: &mut String, v: f64) {
    if v.is_finite() {
        let _ = write!(out, "{}", v);
    } else {
        out.push_str("null");
    }
}

#[no_mangle]
pub extern "C" fn alloc(len: usize) -> *mut u8 {
    let mut buf = Vec::<u8>::with_capacity(len.max(1));
    let ptr = buf.as_mut_ptr();
    std::mem::forget(buf);
    ptr
}

#[no_mangle]
pub unsafe extern "C" fn dealloc(ptr: *mut u8, len: usize) {
    drop(Vec::from_raw_parts(ptr, 0, len.max(1)));
}

#[no_mangle]
pub extern "C" fn out_ptr() -> *const u8 {
    OUT.with(|o| o.borrow().as_ptr())
}

#[no_mangle]
pub extern "C" fn out_len() -> u32 {
    OUT.with(|o| o.borrow().len() as u32)
}

/// Parses a DBC file. Returns the number of messages, or -1 if parsing failed. On success the
/// output holds the message list as JSON: [{"id":256,"name":"EngineControl","signals":4}, …].
#[no_mangle]
pub unsafe extern "C" fn load_dbc(ptr: *const u8, len: usize) -> i32 {
    match dbc::parse_str(input(ptr, len)) {
        Ok(db) => {
            let mut ids: Vec<&dbc::Message> = db.messages.values().collect();
            ids.sort_by_key(|m| m.id);
            let mut out = String::from("[");
            for (i, m) in ids.iter().enumerate() {
                if i > 0 {
                    out.push(',');
                }
                let _ = write!(out, "{{\"id\":{},\"name\":", m.id);
                json_str(&mut out, &m.name);
                let _ = write!(out, ",\"signals\":{}}}", m.signals.len());
            }
            out.push(']');
            let n = db.messages.len() as i32;
            set_out(out);
            DB.with(|d| *d.borrow_mut() = Some(db));
            n
        }
        Err(_) => -1,
    }
}

/// Decodes one frame with the loaded DBC. Returns the JSON length (0 when the ID is unknown):
/// {"name":"EngineControl","signals":[{"name":"EngineRPM","value":812.5,"unit":"rpm","min":0,"max":8000}, …]}
#[no_mangle]
pub unsafe extern "C" fn decode(id: u32, ptr: *const u8, len: usize) -> u32 {
    let data = std::slice::from_raw_parts(ptr, len);
    DB.with(|d| {
        let d = d.borrow();
        let Some(msg) = d.as_ref().and_then(|db| db.lookup(id)) else {
            return set_out(String::new());
        };
        let mut out = String::from("{\"name\":");
        json_str(&mut out, &msg.name);
        out.push_str(",\"signals\":[");
        for (i, s) in msg.signals.iter().enumerate() {
            if i > 0 {
                out.push(',');
            }
            out.push_str("{\"name\":");
            json_str(&mut out, &s.name);
            out.push_str(",\"value\":");
            json_num(&mut out, s.decode(data));
            out.push_str(",\"unit\":");
            json_str(&mut out, &s.unit);
            out.push_str(",\"min\":");
            json_num(&mut out, s.min);
            out.push_str(",\"max\":");
            json_num(&mut out, s.max);
            out.push('}');
        }
        out.push_str("]}");
        set_out(out)
    })
}

/// Parses a candump log, the format canview's replay mode reads:
/// `(1700000000.123456) vcan0 1F4#DEADBEEF`. Returns the number of frames kept.
#[no_mangle]
pub unsafe extern "C" fn load_log(ptr: *const u8, len: usize) -> u32 {
    let mut frames = Vec::new();
    for line in input(ptr, len).lines() {
        let line = line.trim();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        let parts: Vec<&str> = line.split_whitespace().collect();
        if parts.len() < 3 {
            continue;
        }
        let Ok(t) = parts[0].trim_start_matches('(').trim_end_matches(')').parse::<f64>() else {
            continue;
        };
        let Some((id_str, data_str)) = parts[2].split_once('#') else {
            continue;
        };
        let Ok(id) = u32::from_str_radix(id_str, 16) else {
            continue;
        };
        let data_str = data_str.trim_start_matches('#');
        if data_str.len() % 2 != 0 || data_str.len() > 128 {
            continue;
        }
        let data: Option<Vec<u8>> = (0..data_str.len())
            .step_by(2)
            .map(|i| u8::from_str_radix(&data_str[i..i + 2], 16).ok())
            .collect();
        let Some(data) = data else { continue };
        frames.push(Frame { t, id, extended: id_str.len() > 3, data });
    }
    let n = frames.len() as u32;
    LOG.with(|l| *l.borrow_mut() = frames);
    n
}

/// Frame `i` of the loaded log as JSON: {"t":1700000000.12,"id":256,"ext":false,"data":[1,2,3]}.
#[no_mangle]
pub extern "C" fn log_frame(i: u32) -> u32 {
    LOG.with(|l| {
        let l = l.borrow();
        let Some(f) = l.get(i as usize) else {
            return set_out(String::new());
        };
        let mut out = String::from("{\"t\":");
        json_num(&mut out, f.t);
        let _ = write!(out, ",\"id\":{},\"ext\":{},\"data\":[", f.id, f.extended);
        for (j, b) in f.data.iter().enumerate() {
            if j > 0 {
                out.push(',');
            }
            let _ = write!(out, "{}", b);
        }
        out.push_str("]}");
        set_out(out)
    })
}

/// canview's demo mode (src/can/demo.rs): the same IDs, rates and wave-plus-counter payloads, one frame
/// per call. Returns JSON with the delay canview waits before the frame: {"delay":10,"id":256,"ext":false,"data":[…]}.
#[no_mangle]
pub extern "C" fn demo_frame(tick: u32) -> u32 {
    const DEMO_IDS: &[(u32, u8)] = &[(0x100, 8), (0x200, 4), (0x300, 6), (0x400, 2), (0x500, 3), (0x18DAF110, 8)];
    let tick = tick as u64;
    let delay = match tick % 6 {
        0 => 10,
        1 => 20,
        2 => 5,
        3 => 100,
        4 => 50,
        _ => 15,
    };
    let (id, dlc) = DEMO_IDS[(tick % DEMO_IDS.len() as u64) as usize];
    let t = tick as f64 * 0.01;
    let mut out = String::new();
    let _ = write!(out, "{{\"delay\":{},\"id\":{},\"ext\":{},\"data\":[", delay, id, id > 0x7FF);
    for i in 0..dlc as usize {
        let wave = ((t + i as f64 * 0.3).sin() * 127.0 + 128.0) as u8;
        if i > 0 {
            out.push(',');
        }
        let _ = write!(out, "{}", wave.wrapping_add(tick as u8));
    }
    out.push_str("]}");
    set_out(out)
}
