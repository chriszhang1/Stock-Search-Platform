struct PortfolioItem: Identifiable, Decodable {
    var id: String { symbol }
    let symbol: String
    let quantity: Double
    let totalCost: Double
    let averageCost: Double
}
