//! Looks up theme colors and checks their contrast.
use std::collections::HashMap;

const MIN_CONTRAST: f64 = 4.5;

#[derive(Debug, Clone, PartialEq)]
pub struct Color {
    pub name: &'static str,
    pub hex: String,
    pub lightness: f64,
}

#[derive(Debug)]
pub enum PaletteError {
    NotFound(String),
}

#[derive(Default)]
pub struct Palette {
    colors: HashMap<&'static str, Color>,
}

impl Palette {
    pub fn new(entries: Vec<Color>) -> Self {
        let colors = entries.into_iter().map(|c| (c.name, c)).collect();
        Self { colors }
    }

    // Returns the color when the name is known.
    pub fn fetch(&self, name: &str) -> Result<&Color, PaletteError> {
        self.colors
            .get(name)
            .ok_or_else(|| PaletteError::NotFound(name.to_string()))
    }

    pub fn is_readable(&self, name: &str, background: f64) -> bool {
        match self.fetch(name) {
            Ok(color) => ratio(color.lightness, background) >= MIN_CONTRAST,
            Err(_) => false,
        }
    }

    pub fn describe(&self, names: &[&str]) -> Vec<String> {
        let found = names.iter().filter_map(|n| self.fetch(n).ok());
        found.map(|c| format!("{}: {}", c.name, c.hex)).collect()
    }
}

fn ratio(a: f64, b: f64) -> f64 {
    (a.max(b) + 5.0) / (a.min(b) + 5.0)
}
