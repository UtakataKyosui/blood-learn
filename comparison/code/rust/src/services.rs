pub trait Clock {
    fn now(&self) -> u64;
}

pub trait Mailer {
    fn send(&self, to: &str, body: &str) -> bool;
}

pub fn expired(until_ns: u64, clock: &impl Clock) -> bool {
    clock.now() >= until_ns
}

/// 依存は引数で渡す。途中の関数も、値を受け取って次へ渡す。
pub fn remind(to: &str, until_ns: u64, clock: &impl Clock, mailer: &impl Mailer) -> &'static str {
    if expired(until_ns, clock) {
        return "期限切れ";
    }
    if mailer.send(to, "まもなく期限です") {
        "送信"
    } else {
        "失敗"
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::Cell;

    struct TestClock(Cell<u64>);
    impl Clock for TestClock {
        fn now(&self) -> u64 {
            self.0.get()
        }
    }

    struct Accept;
    impl Mailer for Accept {
        fn send(&self, to: &str, body: &str) -> bool {
            !to.is_empty() && !body.is_empty()
        }
    }

    struct Down;
    impl Mailer for Down {
        fn send(&self, _: &str, _: &str) -> bool {
            false
        }
    }

    #[test]
    fn swap_the_clock_and_mailer() {
        let clock = TestClock(Cell::new(0));
        let to = "aoi@example.com";
        assert_eq!(remind(to, 1_000_000_000, &clock, &Accept), "送信");
        assert_eq!(remind(to, 1_000_000_000, &clock, &Down), "失敗");
        clock.0.set(2_000_000_000);
        assert_eq!(remind(to, 1_000_000_000, &clock, &Accept), "期限切れ");
    }
}
