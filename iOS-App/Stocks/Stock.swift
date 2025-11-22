struct Stock: Identifiable, Decodable {
    var id: String { symbol }
    let symbol: String
    let price: Double
    let change: Double
    let percent: Double
}

