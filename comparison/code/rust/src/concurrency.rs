use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Condvar, Mutex, mpsc};
use std::thread;
use std::time::Duration;

/// 取り消しの合図。標準ライブラリにはないので自分で書く。
#[derive(Default)]
pub struct Cancel {
    on: Mutex<bool>,
    wake: Condvar,
}

impl Cancel {
    pub fn cancel(&self) {
        *self.on.lock().unwrap() = true;
        self.wake.notify_all();
    }

    /// 時間まで眠れたら true、途中で取り消されたら false。
    fn sleep(&self, d: Duration) -> bool {
        let on = self.on.lock().unwrap();
        !*self.wake.wait_timeout_while(on, d, |on| !*on).unwrap().0
    }
}

fn fetch(
    name: &'static str,
    ms: u64,
    cancel: &Cancel,
    finished: &AtomicU64,
) -> Option<&'static str> {
    if !cancel.sleep(Duration::from_millis(ms)) {
        return None;
    }
    finished.fetch_add(1, Ordering::SeqCst);
    Some(name)
}

/// thread::scope は、中のスレッドが全部終わるまで戻らない。
pub fn both() -> String {
    let (cancel, finished) = (Cancel::default(), AtomicU64::new(0));
    thread::scope(|s| {
        let seats = s.spawn(|| fetch("席", 40, &cancel, &finished));
        let menu = s.spawn(|| fetch("メニュー", 20, &cancel, &finished));
        format!(
            "{}+{}",
            seats.join().unwrap().unwrap(),
            menu.join().unwrap().unwrap()
        )
    })
}

/// 最初の結果を受け取り、残りを取り消す。戻るのは全員が止まってから。
pub fn fastest() -> (&'static str, u64) {
    let (cancel, finished) = (Cancel::default(), AtomicU64::new(0));
    let first = thread::scope(|s| {
        let (tx, rx) = mpsc::channel();
        for (name, ms) in [("東京", 2000), ("大阪", 10)] {
            let (tx, cancel, finished) = (tx.clone(), &cancel, &finished);
            s.spawn(move || {
                if let Some(v) = fetch(name, ms, cancel, finished) {
                    let _ = tx.send(v);
                }
            });
        }
        let first = rx.recv().unwrap();
        cancel.cancel();
        first
    });
    (first, finished.load(Ordering::SeqCst))
}

pub fn limited() -> &'static str {
    let (cancel, finished) = (Cancel::default(), AtomicU64::new(0));
    let (tx, rx) = mpsc::channel();
    thread::scope(|s| {
        s.spawn(|| {
            let _ = tx.send(fetch("遅い", 2000, &cancel, &finished));
        });
        let got = rx.recv_timeout(Duration::from_millis(30));
        cancel.cancel();
        got.ok().flatten().unwrap_or("時間切れ")
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::Instant;

    #[test]
    fn the_loser_does_not_cost_two_seconds() {
        let start = Instant::now();
        assert_eq!(both(), "席+メニュー");
        assert_eq!(fastest(), ("大阪", 1));
        assert_eq!(limited(), "時間切れ");
        assert!(start.elapsed() < Duration::from_secs(1));
    }
}
