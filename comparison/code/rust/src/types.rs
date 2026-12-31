#[derive(Debug, PartialEq)]
pub enum Status {
    Open,
    Held { until: u64 },
    Booked { name: String },
}

pub fn label(s: &Status) -> String {
    match s {
        Status::Open => "空き".to_string(),
        Status::Held { until } => format!("仮押さえ({until}まで)"),
        Status::Booked { name } => format!("予約済み: {name}"),
    }
}

/// 1〜8人だけを表す型。フィールドを隠し、入口で検査する。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Guests(u64);

impl Guests {
    pub fn new(n: u64) -> Option<Self> {
        (1..=8).contains(&n).then_some(Self(n))
    }
    pub fn get(self) -> u64 {
        self.0
    }
}

pub fn tables(g: Guests) -> u64 {
    g.get().div_ceil(4)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn labels() {
        assert_eq!(label(&Status::Open), "空き");
        assert_eq!(label(&Status::Held { until: 30 }), "仮押さえ(30まで)");
        assert_eq!(
            label(&Status::Booked { name: "Aoi".into() }),
            "予約済み: Aoi"
        );
    }

    #[test]
    fn guests_are_checked_at_the_door() {
        assert_eq!(Guests::new(9), None);
        assert_eq!(Guests::new(5).map(tables), Some(2));
    }

    #[test]
    fn as_truncates() {
        let n: u64 = 300;
        assert_eq!(n as u8, 44);
        assert!(u8::try_from(n).is_err());
    }
}
