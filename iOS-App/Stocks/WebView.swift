import SwiftUI
import WebKit

struct WebView: UIViewRepresentable {
    var path: URL
    var ticker: String

    func makeUIView(context: Context) -> WKWebView {
        let webView = WKWebView()
        webView.navigationDelegate = context.coordinator
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {
        var components = URLComponents(url: path, resolvingAgainstBaseURL: true)
        components?.queryItems = [
            URLQueryItem(name: "ticker", value: ticker)
        ]
        
        if let finalURL = components?.url {
            let request = URLRequest(url: finalURL)
            uiView.load(request)
        }
    }

    func makeCoordinator() -> Coordinator {
        Coordinator(self)
    }

    class Coordinator: NSObject, WKNavigationDelegate {
        var parent: WebView

        init(_ parent: WebView) {
            self.parent = parent
        }
    }
}
