import SwiftUI
import Foundation
import Kingfisher
import SwiftyJSON


struct NewsArticleView: View {
    let article: NewsArticle
    var isFirst: Bool

    var body: some View {
        VStack(alignment: .leading) {
            if isFirst {
                KFImage(article.image)
                    .resizable()
                    .aspectRatio(contentMode: .fill)
                    .frame(width: 350, height: 200)
                    .clipped()
                    .cornerRadius(10)
                    
                
                HStack {
                    Text("\(article.source) ")
                        .font(.caption)
                        .fontWeight(.bold)
                        .foregroundColor(.secondary)
                    Text("\(article.datetime.timeAgo())")
                        .font(.caption)
                        .foregroundColor(.secondary)
                }

                Text(article.headline)
                    .font(.headline)
                    .fontWeight(.bold)
                    .padding(.bottom, 4)
            } else {
                HStack {
                    

                    VStack(alignment: .leading, spacing: 4) {
                        HStack {
                            Text("\(article.source) ")
                                .font(.caption)
                                .fontWeight(.bold)
                                .foregroundColor(.secondary)
                            Text("\(article.datetime.timeAgo())")
                                .font(.caption)
                                .foregroundColor(.secondary)
                        }
                        
                        Text(article.headline)
                            .font(.subheadline)
                            .fontWeight(.bold)
                            .foregroundColor(.primary)
                        
                    }
                    Spacer()
                    KFImage(article.image)
                        .resizable()
                        .aspectRatio(contentMode: .fill)
                        .frame(width: 100, height: 100)
                        .clipped()
                        .cornerRadius(8)

                }
                .padding(.vertical, 4)
            }
        }
        .padding(.horizontal)
    }
}

extension Date {
    func timeAgo() -> String {
        let now = Date()
                let calendar = Calendar.current
                let components = calendar.dateComponents([.year, .month, .day, .hour, .minute], from: self, to: now)

                var result = ""
                var count = 0

                if let year = components.year, year > 0, count < 2 {
                    result += "\(year) yr"
                    count += 1
                }
                if let month = components.month, month > 0, count < 2 {
                    result += (result.isEmpty ? "" : ", ") + "\(month) mo"
                    count += 1
                }
                if let day = components.day, day > 0, count < 2 {
                    result += (result.isEmpty ? "" : ", ") + "\(day) d"
                    count += 1
                }
                if let hour = components.hour, hour > 0, count < 2 {
                    result += (result.isEmpty ? "" : ", ") + "\(hour) hr"
                    count += 1
                }
                if let minute = components.minute, minute > 0, count < 2 {
                    result += (result.isEmpty ? "" : ", ") + "\(minute) min"
                    count += 1
                }
                
                return result.isEmpty ? "Just now" : result
    
    }

    static func fromUnixTimestamp(_ timestamp: Double) -> Date {
        return Date(timeIntervalSince1970: timestamp)
    }
}

