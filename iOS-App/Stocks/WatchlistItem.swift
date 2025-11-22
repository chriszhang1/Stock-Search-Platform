struct WatchlistItem: Identifiable, Decodable {
    var id: String { symbol }
    let symbol: String
    let name: String
}
