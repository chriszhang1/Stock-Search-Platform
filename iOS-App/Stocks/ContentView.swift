import SwiftUI


struct ContentView: View {
    @ObservedObject var viewModel: StockViewModel
    @State private var key = UUID()
    let timer = Timer.publish(every: 15, on: .main, in: .common).autoconnect()

    var body: some View {
        ZStack {
            if viewModel.isHomeLoading {
                NavigationView {
                    VStack {
                        Spacer()
                        ProgressView()
                        Text("Fetching Data...")
                            .font(.subheadline)
                            .foregroundColor(.gray)
                        Spacer()
                    }
                    .navigationTitle("Stocks")
                }
            } else {
                NavigationView {
                    List {
                        if viewModel.searchTerm.isEmpty {
                            dateSection
                            portfolioSection
                            watchlistSection
                            poweredBySection
                        } else {
                            searchResultSection
                        }
                    }
                    .searchable(text: $viewModel.searchTerm)
                    .toolbar {
                        #if os(iOS)
                        EditButton()
                        #endif
                    }
                    .navigationTitle("Stocks")
                }
            }
        }
        .id(key)
        .onAppear {
            self.key = UUID()
            viewModel.fetchPortfolioAndWatchlist()
        }
        .onReceive(timer) { _ in
            viewModel.fetchPortfolioAndWatchlist()
        }
    }
    
    private var dateSection: some View {
        Section {
            Text(Date.now, format: .dateTime.day().month().year())
                .font(.title)
                .fontWeight(.bold)
                .foregroundColor(Color.gray)
                .padding(.vertical, 5.0)
        }
    }
    
    private var portfolioSection: some View {
        Section(header: Text("Portfolio")) {
            HStack {
                VStack(alignment: .leading) {
                    Text("Net Worth")
                        .font(.title3)
                    Text("$\(viewModel.netWorth, specifier: "%.2f")")
                        .font(.title3)
                        .fontWeight(.bold)
                }
                Spacer()
                VStack(alignment: .leading) {
                    Text("Cash Balance")
                        .font(.title3)
                    Text("$\(viewModel.balance, specifier: "%.2f")")
                        .font(.title3)
                        .fontWeight(.bold)
                }
            }
            ForEach(viewModel.portfolioItems) { item in
                NavigationLink(destination: StockDetailView(viewModel: self.viewModel, symbol: item.symbol)) {
                    HStack {
                        VStack(alignment: .leading) {
                            Text(item.symbol)
                                .font(.title3)
                                .fontWeight(.bold)
                            Text("\(item.quantity, specifier: "%.0f") shares")
                                .foregroundStyle(.gray)
                        }
                        Spacer()
                        VStack(alignment: .trailing) {
                            Text("$\((viewModel.stockPrices[item.symbol]?.c ?? 0) * item.quantity, specifier: "%.2f")")
                                .fontWeight(.bold)
                            let change = ((viewModel.stockPrices[item.symbol]?.c ?? 0) - item.averageCost) * item.quantity
                            let change_percent = (change / (item.averageCost * item.quantity)) * 100
                            HStack{
                                Image(systemName: change >= 0 ? "arrow.up.forward" : "arrow.down.forward")
                                    .foregroundColor(change >= 0 ? .green : .red)
                                Text("$\(change, specifier: "%.2f") (\(change_percent, specifier: "%.2f")%)")
                                    .foregroundStyle(change < 0 ? .red : .green)
                            }
                        }
                    }
                }
            }
            .onMove(perform: movePortfolio)
        }
    }
    
    private var watchlistSection: some View {
        Section(header: Text("Favorites")) {
            ForEach(viewModel.watchlistItems, id: \.id) { item in
                NavigationLink(destination: StockDetailView(viewModel: self.viewModel, symbol: item.symbol)) {
                    HStack {
                        VStack(alignment: .leading) {
                            Text(item.symbol)
                                .font(.title3)
                                .fontWeight(.bold)
                            Text(item.name)
                                .foregroundStyle(.gray)
                        }
                        Spacer()
                        VStack(alignment: .trailing) {
                            Text("$\(viewModel.stockPrices[item.symbol]?.c ?? 0, specifier: "%.2f")")
                                .fontWeight(.bold)
                            HStack{
                                Image(systemName: viewModel.stockPrices[item.symbol]?.d ?? 0 >= 0 ? "arrow.up.forward" : "arrow.down.forward")
                                    .foregroundColor(viewModel.stockPrices[item.symbol]?.d ?? 0 >= 0 ? .green : .red)
                                Text("$\(viewModel.stockPrices[item.symbol]?.d ?? 0, specifier: "%.2f") (\(viewModel.stockPrices[item.symbol]?.dp ?? 0, specifier: "%.2f")%)")
                                    .foregroundStyle(viewModel.stockPrices[item.symbol]?.d ?? 0 < 0 ? .red : .green)
                            }
                            
                        }
                            
                    }
                }
            }
            .onMove(perform: moveWatchlist)
            .onDelete(perform: { indexSet in
                indexSet.forEach { index in
                    let symbol = viewModel.watchlistItems[index].symbol
                    viewModel.deleteFromWatchlist(symbol: symbol)
                }
            })
        }
    }
    
    private var poweredBySection: some View {
        Section {
            HStack {
                Spacer()
                Link("Powered by Finnhub.io",
                     destination: URL(string: "https://www.finnhub.io")!)
                .font(.subheadline)
                .foregroundStyle(.gray)
                
                Spacer()
            }
        }
    }
    
    private var searchResultSection: some View {
        Section {
            ForEach(viewModel.searchResult, id: \.id) { result in
                NavigationLink(destination: StockDetailView(viewModel: self.viewModel, symbol: result.symbol)) {
                    VStack(alignment: .leading) {
                        Text(result.displaySymbol).font(.headline)
                        Text(result.description).font(.subheadline)
                    }
                }
            }
        }
    }
    
    func movePortfolio(from: IndexSet, to: Int) {
        withAnimation {
            viewModel.portfolioItems.move(fromOffsets: from, toOffset: to)
        }
    }
    
    func moveWatchlist(from: IndexSet, to: Int) {
        withAnimation {
            viewModel.watchlistItems.move(fromOffsets: from, toOffset: to)
        }
    }
    
    func deleteWatchlist(offsets: IndexSet) {
        withAnimation {
            guard let index = offsets.first else { return }
            let symbol = viewModel.watchlistItems[index].symbol
            viewModel.deleteFromWatchlist(symbol: symbol)
            viewModel.watchlistItems.remove(atOffsets: offsets)
        }
    }
}

#Preview {
    ContentView(viewModel: StockViewModel())
}
