import SwiftUI
import SwiftyJSON


struct StockDetailView: View {
    @ObservedObject var viewModel: StockViewModel
    let symbol: String
    @State private var showToast = false
    @State private var showTradeSheet = false
    @State private var numberOfShares = ""
    @State private var showDetail = false
    @State private var selectedArticle: NewsArticle?

    
    var body: some View {
        VStack {
            if viewModel.isLoading {
                VStack {
                    Spacer()
                    ProgressView()
                    Text("Fetching Data...")
                        .font(.subheadline)
                        .foregroundColor(.gray)
                    Spacer()
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            } else {
                ScrollView {
                    stockSection
                    tabSection
                    portfolioSection
                    statsSection
                    aboutSection
                    insightsSection
                    graphSection
                    newsSection
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
        .onAppear {
            viewModel.fetchDetails(for: symbol)
        }
        .navigationBarTitle(Text(viewModel.details["ticker"].string ?? ""), displayMode: .inline)
        .navigationBarItems(trailing: Button(action: {
            withAnimation {
                showToast.toggle()
                if let isInWatchlist = viewModel.isInWatchlist.bool {
                    if isInWatchlist == false {
                        viewModel.addToWatchlist(symbol: viewModel.details["ticker"].string ?? "", name: viewModel.details["name"].string ?? "")
                        viewModel.isInWatchlist.bool = true
                    } else {
                        viewModel.deleteFromWatchlist(symbol: viewModel.details["ticker"].string ?? "")
                        viewModel.isInWatchlist.bool = false
                    }
                }
            }
        }) {
            Image(systemName: viewModel.isInWatchlist.bool ?? false ? "plus.circle.fill" : "plus.circle")
                .foregroundColor(.blue)
        })
        .toast(isShowing: $showToast, text: viewModel.isInWatchlist.bool ?? false ? "Adding \(viewModel.details["ticker"].string ?? "") to Favorites" : "Removing \(viewModel.details["ticker"].string ?? "") from Favorites")
    }
    
    
    
    private var stockSection: some View {
        VStack(alignment: .leading, spacing: 15) {
            if let ticker = viewModel.details["ticker"].string {
                Text(ticker)
                    .font(.title)
                    .fontWeight(.bold)
            }
            if let companyName = viewModel.details["name"].string {
                Text(companyName)
                    .font(.subheadline)
                    .foregroundStyle(.gray)
            }
            HStack {
                if let price = viewModel.price["c"].double {
                    Text("$\(price, specifier: "%.2f")")
                        .font(.title)
                        .fontWeight(.bold)
                }
                Spacer()
                if let change = viewModel.price["d"].double {
                    if let percent = viewModel.price["dp"].double {
                        Image(systemName: change >= 0 ? "arrow.up.forward" : "arrow.down.forward")
                            .foregroundColor(change >= 0 ? .green : .red)
                        Text("$\(change, specifier: "%.2f") (\(percent, specifier: "%.2f")%)")
                            .font(.title3)
                            .foregroundColor(change >= 0 ? .green : .red)
                    }
                }
                Spacer()
            }
        }
        .padding(.leading)
    }
    
    private var tabSection: some View {
        TabView {
            if let path = Bundle.main.url(forResource: "hourlyChart", withExtension: "html") {
                WebView(
                    path: path,
                    ticker: viewModel.details["ticker"].string ?? "AAPL"
                )
                .frame(height: 410)
                .tabItem {
                    Label("Hourly", systemImage: "chart.xyaxis.line")
                }
            }
            
            if let path = Bundle.main.url(forResource: "historicalChart", withExtension: "html") {
                WebView(
                    path: path,
                    ticker: viewModel.details["ticker"].string ?? "AAPL"
                )
                .frame(height: 410)
                .tabItem {
                    Label("Historical", systemImage: "clock.fill")
                }
            }
        }
        .frame(height: 450)
    }
    
    private var portfolioSection: some View {
        VStack(alignment: .leading) {
            Text("Portfolio")
                .font(.title)
            HStack {
                VStack(alignment: .leading, spacing: 15) {
                    if let share = viewModel.portfolio["quantity"].int {
                        if share == 0 {
                            Text("You have 0 shares of \(symbol).")
                                .font(.body)
                            Text("Start trading!")
                                .font(.body)
                        } else {
                            HStack {
                                Text("Shares Owned:  ")
                                    .font(.body)
                                    .fontWeight(.bold)
                                Text("\(share)")
                            }
                            HStack {
                                Text("Avg. Cost:  ")
                                    .fontWeight(.bold)
                                Text("$\(viewModel.portfolio["averageCost"].double!, specifier: "%.2f")")
                            }
                            HStack {
                                Text("Total Cost:  ")
                                    .fontWeight(.bold)
                                Text("$\(viewModel.portfolio["totalCost"].double!, specifier: "%.2f")")
                            }
                            HStack {
                                let change = (viewModel.price["c"].double! - viewModel.portfolio["averageCost"].double!) * viewModel.portfolio["quantity"].double!
                                Text("Change:  ")
                                    .fontWeight(.bold)
                                Text("$\(change, specifier: "%.2f")")
                                    .foregroundColor(change >= 0 ? .green : .red)
                            }
                            HStack {
                                let value = (viewModel.price["c"].double!) * viewModel.portfolio["quantity"].double!
                                Text("Market Value:  ")
                                    .fontWeight(.bold)
                                Text("$\(value, specifier: "%.2f")")
                                    .foregroundColor(value >= 0 ? .green : .red)
                            }
                        }
                    }
                }
                Spacer()
                Button(action: {
                    self.showTradeSheet = true
                    print("Trade button tapped")
                }) {
                    Text("Trade")
                        .font(.system(size: 18, weight: .medium, design: .default))
                        .foregroundColor(.white)
                        .padding(.vertical, 15)
                        .padding(.horizontal, 50)
                        .background(Color.green)
                        .cornerRadius(25)
                        .shadow(color: Color.green.opacity(0.3), radius: 10, x: 0, y: 5)
                }
                
                .sheet(isPresented: Binding(
                    get: { showTradeSheet },
                    set: { showTradeSheet = $0 }
                )) {
                    TradeSheet(viewModel: self.viewModel, numberOfShares: $numberOfShares)
                }
            }
        }
        .padding(.leading)
        .padding(.trailing)
    }
    
    private var statsSection: some View {
        VStack(alignment: .leading) {
            Text("Stats")
                .font(.title)
                .padding(.top, 15.0)
                .padding(.bottom, 15.0)
            HStack {
                VStack(alignment: .leading, spacing: 15) {
                    HStack {
                        Text("High Price:  ")
                            .font(.body)
                            .fontWeight(.bold)
                        Text("$\(viewModel.price["h"].double!, specifier: "%.2f")")
                    }
                    HStack {
                        Text("Low Price:  ")
                            .font(.body)
                            .fontWeight(.bold)
                        Text("$\(viewModel.price["l"].double!, specifier: "%.2f")")
                    }
                }
                Spacer()
                VStack(alignment: .leading, spacing: 15) {
                    HStack {
                        Text("Open Price:  ")
                            .font(.body)
                            .fontWeight(.bold)
                        Text("$\(viewModel.price["o"].double!, specifier: "%.2f")")
                    }
                    HStack {
                        Text("Prev. Close:  ")
                            .font(.body)
                            .fontWeight(.bold)
                        Text("$\(viewModel.price["pc"].double!, specifier: "%.2f")")
                    }
                }
            }
        }
        .padding(.leading)
        .padding(.trailing)
    }
    
    private var aboutSection: some View {
        VStack(alignment: .leading) {
            Text("About")
                .font(.title)
                .padding(.top, 15.0)
                .padding(.bottom, 15.0)
            HStack {
                VStack(alignment: .leading, spacing: 15) {
                    Text("IPO Start Date:")
                        .fontWeight(.bold)
                    Text("Industry:")
                        .fontWeight(.bold)
                    Text("Webpage:")
                        .fontWeight(.bold)
                    Text("Company Peers:")
                        .fontWeight(.bold)
                }
                Spacer()
                VStack(alignment: .leading, spacing: 15) {
                    let str = viewModel.details["ipo"].string!
                    let start = str.index(str.startIndex, offsetBy: 0)
                    let end = str.index(str.startIndex, offsetBy: 9)
                    let ipo = str[start...end]
                    Text("\(ipo)")
                    Text("\(viewModel.details["finnhubIndustry"].string!)")
                    Link(viewModel.details["weburl"].string!, destination: URL(string: viewModel.details["weburl"].string!)!)
                        .foregroundColor(.blue)
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack {
                            ForEach(viewModel.peer.indices, id: \.self) { index in
                                Button(action: {
                                    viewModel.fetchDetails(for: viewModel.peer[index])
                                }) {
                                    Text(viewModel.peer[index])
                                        .foregroundColor(.blue)
                                }
                                if index < viewModel.peer.count - 1 {
                                    Text(",")
                                        .foregroundColor(.blue)
                                }
                            }
                        }
                    }
                }
            }
        }
        .padding(.leading)
        .padding(.trailing)
    }
    
    private var insightsSection: some View {
        VStack(alignment: .leading) {
            Text("Insights")
                .font(.title)
                .padding(.top, 15.0)
                .padding(.bottom, 1.0)
                .frame(maxWidth: .infinity,alignment: .leading)
            Text("Insider Sentiments")
                .font(.title)
                .padding(.bottom, 15.0)
                .frame(maxWidth: .infinity,alignment: .center)
            HStack {
                VStack(alignment: .leading, spacing: 15) {
                    Text("\(viewModel.details["name"].string!)")
                        .fontWeight(.bold)
                    Divider()
                    Text("Total:")
                        .fontWeight(.bold)
                    Divider()
                    Text("Positive:")
                        .fontWeight(.bold)
                    Divider()
                    Text("Negative:")
                        .fontWeight(.bold)
                    Divider()
                }
                VStack(alignment: .leading, spacing: 15) {
                    Text("MSPR")
                        .fontWeight(.bold)
                    Divider()
                    Text("\(viewModel.insider["totalMSPR"].double!, specifier: "%.2f")")
                    Divider()
                    Text("\(viewModel.insider["positiveMSPR"].double!, specifier: "%.2f")")
                    Divider()
                    Text("\(viewModel.insider["negativeMSPR"].double!, specifier: "%.2f")")
                    Divider()
                }
                VStack(alignment: .leading, spacing: 15) {
                    Text("Change")
                        .fontWeight(.bold)
                    Divider()
                    Text("\(viewModel.insider["totalChange"].double!, specifier: "%.0f")")
                    Divider()
                    Text("\(viewModel.insider["positiveChange"].double!, specifier: "%.0f")")
                    Divider()
                    Text("\(viewModel.insider["negativeChange"].double!, specifier: "%.0f")")
                    Divider()
                }
            }
        }
        .padding(.leading)
    }
    
    private var graphSection: some View {
        VStack(alignment: .leading) {
            if let path = Bundle.main.url(forResource: "trendChart", withExtension: "html") {
                WebView(
                    path: path,
                    ticker: viewModel.details["ticker"].string ?? "AAPL"
                )
                .frame(height: 410)
            }
            
            Spacer()
            
            if let path = Bundle.main.url(forResource: "epsChart", withExtension: "html") {
                WebView(
                    path: path,
                    ticker: viewModel.details["ticker"].string ?? "AAPL"
                )
                .frame(height: 410)
            }
        }
    }
    
    private var newsSection: some View {
        VStack(alignment: .leading) {
            Text("News")
                .font(.title)
                .padding(.top, 15.0)
                .padding(.bottom, 15.0)
                .padding( .leading)
            ForEach(Array(viewModel.news.enumerated()), id: \.element.id) { index, article in
                VStack {
                    if index == 0 {
                        NewsArticleView(article: article, isFirst: true)
                        Divider()
                    } else {
                        NewsArticleView(article: article, isFirst: false)
                    }
                }
                .onTapGesture {
                    self.selectedArticle = article
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
                        self.showDetail.toggle()
                    }
                }
                .listRowInsets(EdgeInsets())
            }
            .sheet(isPresented: Binding(
                get: { showDetail },
                set: { showDetail = $0 }
            )) {
                if let article = selectedArticle {
                    NewsDetailSheet(article: article)
                }
            }
        }
        
    }
}


#Preview {
    StockDetailView(viewModel: StockViewModel(), symbol: "AAPL")
}
