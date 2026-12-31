#[derive(Debug, PartialEq)]
pub struct BadNumber {
    pub text: String,
}

#[derive(Debug, PartialEq)]
pub struct OutOfRange {
    pub n: u64,
}

/// 2種類の失敗を1つの戻り値にするための enum と変換。
#[derive(Debug, PartialEq)]
pub enum GuestsError {
    BadNumber(BadNumber),
    OutOfRange(OutOfRange),
}

impl From<BadNumber> for GuestsError {
    fn from(e: BadNumber) -> Self {
        Self::BadNumber(e)
    }
}

impl From<OutOfRange> for GuestsError {
    fn from(e: OutOfRange) -> Self {
        Self::OutOfRange(e)
    }
}

pub fn parse_number(text: &str) -> Result<u64, BadNumber> {
    text.parse().map_err(|_| BadNumber {
        text: text.to_string(),
    })
}

pub fn check_range(n: u64) -> Result<u64, OutOfRange> {
    if (1..=8).contains(&n) {
        Ok(n)
    } else {
        Err(OutOfRange { n })
    }
}

pub fn guests(text: &str) -> Result<u64, GuestsError> {
    let n = parse_number(text)?;
    Ok(check_range(n)?)
}

pub fn message(input: &str) -> String {
    match guests(input) {
        Ok(n) => format!("{n}名"),
        Err(GuestsError::BadNumber(BadNumber { text })) => format!("数字ではありません: {text}"),
        Err(GuestsError::OutOfRange(OutOfRange { n })) => format!("1〜8名で入力してください: {n}"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn success_and_both_failures() {
        assert_eq!(message("4"), "4名");
        assert_eq!(message("abc"), "数字ではありません: abc");
        assert_eq!(message("12"), "1〜8名で入力してください: 12");
    }

    #[test]
    fn default_value() {
        assert_eq!(guests("abc").unwrap_or(2), 2);
    }
}
