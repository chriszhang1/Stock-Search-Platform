import SwiftUI

struct ContainerView: View {
    enum AppState { case splash, content }
    @State private var state = AppState.splash
    @ObservedObject var viewModel = StockViewModel()
    var body: some View {
        switch state {
        case .splash:
            SplashView(state: $state)
        case .content:
            ContentView(viewModel: viewModel)
        }
    }
}

#Preview {
    ContainerView()
}
