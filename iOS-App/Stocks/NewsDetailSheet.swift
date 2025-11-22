import Foundation
import SwiftUI
import Kingfisher

struct NewsDetailSheet: View {
    let article: NewsArticle
    @Environment(\.dismiss) var dismiss
    
    var body: some View {
        NavigationView {
            ScrollView {
                VStack(alignment: .leading) {
                    Text(article.source)
                        .font(.title)
                        .fontWeight(.bold)
                    
                    Text("\(article.datetime, formatter: dateFormatter)")
                        .font(.subheadline)
                        .foregroundColor(.secondary)
                    
                    Divider()
                    
                    Link(destination: article.image ) {
                        KFImage(article.image)
                            .resizable()
                            .aspectRatio(contentMode: .fit)
                            .cornerRadius(10)
                    }
                    
                    Text(article.headline)
                        .font(.title3)
                        .fontWeight(.bold)
                        .padding(.top)
                    
                    Text(article.summary)
                        .font(.body)
                        .padding(.vertical)
                    
                    HStack {
                        Text("For more details click ")
                            .font(.body)
                            .foregroundColor(.secondary)
                        Link("here...", destination: article.url)
                            .foregroundColor(.blue)
                    }
                    
                    
                    HStack {
                        socialMediaButton(platform: "X", url: article.url, title: article.headline)
                        socialMediaButton(platform: "Facebook", url: article.url)
                        Spacer()
                    }
                    
                    Spacer()
                }
                .padding()
                .navigationBarItems(trailing: Button(action: {
                    dismiss()
                }) {
                    Image(systemName: "xmark")
                        .foregroundColor(.black)
                })
            }
            .navigationBarTitle(Text(""), displayMode: .inline)
        }
    }
    
    private func socialMediaButton(platform: String, url: URL, title: String? = nil) -> some View {
        Button(action: {
            openSocialMedia(platform: platform, url: url, title: title)
        }) {
            Image(platform == "X" ? "x" : "facebook")
                .resizable()
                .aspectRatio(contentMode: .fit)
                .scaledToFit()
                .frame(width: 50, height: 50)
        }
    }
    
    private func openSocialMedia(platform: String, url: URL, title: String? = nil) {
        let urlString: String
        if platform == "X" {
            urlString = "https://twitter.com/intent/tweet?text=\(title?.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? "")&url=\(url.absoluteString)"
        } else {
            urlString = "https://www.facebook.com/sharer/sharer.php?u=\(url.absoluteString)"
        }
        
        if let socialURL = URL(string: urlString) {
            UIApplication.shared.open(socialURL)
        }
    }
    
    private var dateFormatter: DateFormatter {
        let formatter = DateFormatter()
        formatter.dateFormat = "MMMM dd, yyyy"
        return formatter
    }
}
