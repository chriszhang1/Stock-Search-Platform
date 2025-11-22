import Foundation
import Alamofire
import Combine
import SwiftyJSON

class StockViewModel: ObservableObject {
    @Published var stocks: [Stock] = []
    @Published var search: String = ""
    @Published var searchTerm: String = ""
    @Published var searchResult: [SearchResult] = []
    @Published var portfolioItems: [PortfolioItem] = []
    @Published var watchlistItems: [WatchlistItem] = []
    @Published var stockPrices: [String: PriceResponse] = [:]
    @Published var favorites: [Stock] = []
    @Published var netWorth: Double = 0.0
    @Published var balance: Double = 0.0
    private var searchCancellable: AnyCancellable?
    private let debounceDelay = 0.3
    @Published var details: JSON = JSON.null
    @Published var isInWatchlist: JSON = JSON.null
    @Published var price: JSON = JSON.null
    @Published var portfolio: JSON = JSON.null
    @Published var peer: [String] = []
    @Published var insider: JSON = JSON.null
    @Published var news = [NewsArticle]()
    @Published var isHomeLoading = true
    @Published var isLoading = true
    @Published var todayString: String = ""
    @Published var yesterdayString: String = ""
    
    
    private var dateFormatter: DateFormatter {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter
    }
    
    init() {
        searchCancellable = $searchTerm
            .removeDuplicates()
            .debounce(for: .seconds(debounceDelay), scheduler: DispatchQueue.main)
            .sink { [weak self] symbol in
                self?.searchStock(symbol: symbol)
            }
        let today = Date()
        todayString = dateFormatter.string(from: today)

        let yesterday = Calendar.current.date(byAdding: .day, value: -1, to: today)!
        yesterdayString = dateFormatter.string(from: yesterday)
    }
    
    struct PriceResponse: Decodable {
        let c: Double
        let d: Double
        let dp: Double
        let h: Double
        let l: Double
        let o: Double
        let pc: Double
        let t: Double
    }
    
    struct SearchResult: Identifiable, Decodable {
        var id: String { symbol }
        let description: String
        let displaySymbol: String
        let symbol: String
        let type: String
    }
    
    func searchStock(symbol: String) {
        guard !searchTerm.isEmpty else {
            searchResult = []
            return
        }
        let urlString = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/stock-search/\(symbol)"
        guard let url = URL(string: urlString) else { return }
        AF.request(url).responseDecodable(of: [SearchResult].self) { response in
            guard let stocks = response.value else { return }
            DispatchQueue.main.async {
                self.searchResult = stocks
            }
        }
    }
    
    func fetchDetails(for symbol: String) {
        isLoading = true
 
        let group = DispatchGroup()
        
        // Fetch company details
        let companyDetailsUrl = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/search/\(symbol)"
        group.enter()
        AF.request(companyDetailsUrl).responseJSON { response in
            switch response.result {
            case .success(let value):
                let json = JSON(value)
                DispatchQueue.main.async {
                    self.details = json
                }
            case .failure(let error):
                print("Failed to fetch company details: \(error)")
            }
            group.leave()
        }
        
        // Fetch watchlist status
        let watchlistUrl = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/watchlist/check/\(symbol)"
        group.enter()
        AF.request(watchlistUrl).responseJSON { response in
            switch response.result {
            case .success(let value):
                let json = JSON(value)
                DispatchQueue.main.async {
                    self.isInWatchlist = json
                }
            case .failure(let error):
                print("Failed to fetch watchlist status: \(error)")
            }
            group.leave()
        }
        
        // Fetch stock price
        let stockPriceUrl = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/quote/\(symbol)"
        group.enter()
        AF.request(stockPriceUrl).responseJSON { response in
            switch response.result {
            case .success(let value):
                let json = JSON(value)
                DispatchQueue.main.async {
                    self.price = json
                }
            case .failure(let error):
                print("Failed to fetch stock price: \(error)")
            }
            group.leave()
        }
        
        // Fetch a stock in portfolio
        let shareUrl = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/portfolio/\(symbol)"
        group.enter()
        AF.request(shareUrl).responseJSON { response in
            switch response.result {
            case .success(let value):
                let json = JSON(value)
                DispatchQueue.main.async {
                    self.portfolio = json
                }
            case .failure(let error):
                print("Failed to fetch stock portfolio: \(error)")
            }
            group.leave()
        }
        
        // Fetch peer
        let peerUrl = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/peer/\(symbol)"
        group.enter()
        AF.request(peerUrl).responseJSON { response in
            switch response.result {
            case .success(let value):
                let json = JSON(value)
                DispatchQueue.main.async {
                    self.peer = json.arrayValue
                        .map { $0.stringValue }
                        .filter { !$0.contains(".") }
                }
            case .failure(let error):
                print("Failed to fetch peer: \(error)")
            }
            group.leave()
        }
        
        // Fetch insider
        let insiderUrl = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/insider/\(symbol)"
        group.enter()
        AF.request(insiderUrl).responseJSON { response in
            switch response.result {
            case .success(let value):
                let json = JSON(value)
                DispatchQueue.main.async {
                    self.insider = json
                }
            case .failure(let error):
                print("Failed to fetch insider: \(error)")
            }
            group.leave()
        }
        
        // Fetch news
        let newsUrl = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/news/\(symbol)"
        group.enter()
        AF.request(newsUrl).responseJSON { response in
            switch response.result {
            case .success(let value):
                let json = JSON(value)
                
                let filtered = json.arrayValue.filter {
                    !$0["headline"].stringValue.isEmpty &&
                    !$0["image"].stringValue.isEmpty
                }.prefix(20)
               
                
                let articles = filtered.map { item -> NewsArticle in
                    return NewsArticle(
                        id: item["id"].stringValue,  // Ensure this is a String
                        headline: item["headline"].stringValue,
                        source: item["source"].stringValue,
                        datetime: Date(timeIntervalSince1970: item["datetime"].doubleValue),
                        image: URL(string: item["image"].stringValue)!,
                        summary: item["summary"].stringValue,
                        url: URL(string: item["url"].stringValue)!
                    )
                }
                
                DispatchQueue.main.async {
                    self.news = articles
                }
            case .failure(let error):
                print("Failed to fetch news: \(error)")
            }
            group.leave()
        }
        
        
        group.notify(queue: .main) {
            self.isLoading = false
        }
    }
    
    
    func fetchPortfolioAndWatchlist() {
        let group = DispatchGroup()
        print("Fetching Data...")
        group.enter()
        fetchPortfolio {
            group.leave()
        }

        group.enter()
        fetchWatchlist {
            group.leave()
        }
        

        group.notify(queue: .main) {
            self.fetchStockPrices {
                self.fetchBalance()
                self.isHomeLoading = false
            }
        }
    }
    
    func fetchBalance() {
        AF.request("http://frozenforest.us-west-1.elasticbeanstalk.com/api/balance")
            .responseDecodable(of: Double.self) { [weak self] response in
                guard let self = self else { return }
                switch response.result {
                case .success(let items):
                    self.balance = items
                    self.updateNetWorth()
                case .failure(let error):
                    print("Error: \(error)")
                }
            }
    }
    
    func fetchPortfolio(completion: @escaping () -> Void) {
        AF.request("http://frozenforest.us-west-1.elasticbeanstalk.com/api/portfolio")
            .responseDecodable(of: [PortfolioItem].self) { [weak self] response in
                guard let self = self else { return }
                switch response.result {
                case .success(let items):
                    self.portfolioItems = items
                case .failure(let error):
                    print("Error: \(error)")
                }
                completion()
            }
    }
    
    func fetchWatchlist(completion: @escaping () -> Void) {
        AF.request("http://frozenforest.us-west-1.elasticbeanstalk.com/api/watchlist")
            .responseDecodable(of: [WatchlistItem].self) { [weak self] response in
                guard let self = self else { return }
                switch response.result {
                case .success(let items):
                    self.watchlistItems = items
                case .failure(let error):
                    print("Error: \(error)")
                }
                completion()
            }
    }
    
    func fetchStockPrices(completion: @escaping () -> Void) {
        let portfolioSymbols = self.portfolioItems.map { $0.symbol }
        let watchlistSymbols = self.watchlistItems.map { $0.symbol }
        let allSymbols = Set(portfolioSymbols + watchlistSymbols)
        let dispatchGroup = DispatchGroup()
        
        for symbol in allSymbols {
            dispatchGroup.enter()
            fetchStockPrice(symbol: symbol) {
                dispatchGroup.leave()
            }
        }
        
        dispatchGroup.notify(queue: .main) {
            completion()
        }
    }
    
    func fetchStockPrice(symbol: String, completion: @escaping () -> Void) {
        let url = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/quote/\(symbol)"
        
        AF.request(url).responseDecodable(of: PriceResponse.self) { response in
            switch response.result {
            case .success(let priceResponse):
                DispatchQueue.main.async {
                    self.stockPrices[symbol] = priceResponse
                }
            case .failure(let error):
                print("Error fetching stock data: \(error.localizedDescription)")
            }
            completion()
        }
    }
    
    
    func updateNetWorth() {
        self.netWorth = self.balance
        for item in self.portfolioItems {
            self.netWorth += (self.stockPrices[item.symbol]?.c ?? 0) * item.quantity
        }
    }
    
    func deleteFromWatchlist(symbol: String) {
        let url = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/watchlist/\(symbol)"
        AF.request(url, method: .delete).response { response in
            switch response.result {
            case .success:
                DispatchQueue.main.async {
                    self.watchlistItems.removeAll { $0.symbol == symbol }
                }
                print("Deleted \(symbol) from watchlist successfully")
            case .failure(let error):
                print("Error deleting \(symbol) from watchlist: \(error.localizedDescription)")
            }
        }
    }
    
    func addToWatchlist(symbol: String, name: String) {
        let url = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/watchlist"
        let parameters: Parameters = [
            "symbol": symbol,
            "name": name
        ]

        AF.request(url, method: .post, parameters: parameters, encoding: JSONEncoding.default).responseJSON { response in
            switch response.result {
            case .success:
                DispatchQueue.main.async {
                    let newWatchlistItem = WatchlistItem(symbol: symbol, name: name)
                    self.watchlistItems.append(newWatchlistItem)
                    print("Stock successfully added to watchlist.")
                }
            case .failure(let error):
                print("Failed to add stock to watchlist: \(error)")
            }
        }
    }
    
    func buyStock(symbol: String, quantity: Int, price: Double) {
        let url = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/portfolio/buy"
        let parameters: Parameters = [
            "symbol": symbol,
            "quantity": quantity,
            "price": price
        ]
        
        AF.request(url, method: .post, parameters: parameters, encoding: JSONEncoding.default).responseJSON { response in
            switch response.result {
            case .success:
                DispatchQueue.main.async {
                    self.fetchPortfolio{
                        let shareUrl = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/portfolio/\(symbol)"
                        AF.request(shareUrl).responseJSON { response in
                            switch response.result {
                            case .success(let value):
                                let json = JSON(value)
                                DispatchQueue.main.async {
                                    self.portfolio = json
                                }
                            case .failure(let error):
                                print("Failed to fetch stock portfolio: \(error)")
                            }
                            
                        }
                        self.fetchBalance()
                        self.updateNetWorth()
                    }
                    print("Buy stock successful")
                }
            case .failure(let error):
                print("Failed to buy stock: \(error)")
            }
        }
    }
    
    func sellStock(symbol: String, quantity: Int, price: Double) {
        let url = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/portfolio/sell"
        let parameters: Parameters = [
            "symbol": symbol,
            "quantity": quantity,
            "price": price
        ]
        
        AF.request(url, method: .post, parameters: parameters, encoding: JSONEncoding.default).responseJSON { response in
            switch response.result {
            case .success:
                DispatchQueue.main.async {
                    self.fetchPortfolio{
                        let shareUrl = "http://frozenforest.us-west-1.elasticbeanstalk.com/api/portfolio/\(symbol)"
                        AF.request(shareUrl).responseJSON { response in
                            switch response.result {
                            case .success(let value):
                                let json = JSON(value)
                                DispatchQueue.main.async {
                                    self.portfolio = json
                                }
                            case .failure(let error):
                                print("Failed to fetch stock portfolio: \(error)")
                            }
                            
                        }
                        self.fetchBalance()
                        self.updateNetWorth()
                    }
                    print("Sell stock successful")
                }
            case .failure(let error):
                print("Failed to buy stock: \(error)")
            }
        }
    }
    
    var filteredStocks: [Stock] {
        if search.isEmpty {
            return stocks
        } else {
            return stocks.filter { $0.symbol.lowercased().contains(search.lowercased()) }
        }
    }
}

