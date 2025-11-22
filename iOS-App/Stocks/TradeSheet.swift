import Foundation
import SwiftUI

struct TradeSheet: View {
    @ObservedObject var viewModel: StockViewModel
    @Environment(\.dismiss) var dismiss
    @Binding var numberOfShares: String
    @State private var showConfirmation = false
    @State private var isBuying = true
    @State private var showToast = false
    @State private var toastText = ""

    var body: some View {
        if showConfirmation {
            VStack {
                Spacer()
                Text("Congratulations!")
                    .font(.largeTitle)
                    .fontWeight(.semibold)
                    .foregroundColor(.white)
                    .padding()

                Text("You have successfully \(isBuying ? "bought" : "sold") \(numberOfShares) shares of \(viewModel.details["ticker"].stringValue)")
                    .multilineTextAlignment(.center)
                    .foregroundColor(.white)
                    .padding(.horizontal)
                
                Spacer()

                Button(action: {
                    dismiss()
                }) {
                    Text("Done")
                        .fontWeight(.bold)
                        .foregroundColor(.green)
                        .padding(.vertical, 15)
                        .padding(.horizontal, 150)
                        .background(Color.white)
                        .cornerRadius(25)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(Color.green)
        } else {
            NavigationView {
                VStack {
                    Text("Trade \(viewModel.details["name"].stringValue) shares")
                        .font(.headline)
                        .offset(y: -25)
                    
                    Spacer()
                    
                    HStack {
                        TextField("0", text: $numberOfShares)
                            .keyboardType(.decimalPad)
                            .font(.system(size: 100))
                            .multilineTextAlignment(.leading)
                            .frame(minWidth: 0, maxWidth: .infinity, alignment: .leading)
                            .zIndex(1)
                        
                        Spacer()
                        Text("\((Double(numberOfShares) ?? 0) <= 1 ? "Share" : "Shares")")
                            .font(.title)
                            .frame(alignment: .trailing)
                            .padding(.top, 50)
                            .zIndex(0)
                    }
                    
                    HStack {
                        Spacer()
                        Text("x $\(viewModel.price["c"].doubleValue, specifier: "%.2f")/share = $\(((Double(numberOfShares) ?? 0) * viewModel.price["c"].doubleValue), specifier: "%.2f")")
                            .font(.body)
                            .padding(.leading)
                    }
                    
                    Spacer()
                    
                    Text("$\(viewModel.balance, specifier: "%.2f") available to buy \(viewModel.details["ticker"].stringValue)")
                        .font(.subheadline)
                        .foregroundColor(.secondary)
                        .padding()
                    
                    HStack {
                        Button(action: {
                            if validateTransaction(isBuying: true) {
                                withAnimation {
                                    self.showConfirmation = true
                                    self.isBuying = true
                                    viewModel.buyStock(symbol: viewModel.details["ticker"].stringValue, quantity: Int(numberOfShares)!, price: viewModel.price["c"].doubleValue)
                                }
                            }
                        }) {
                            Text("Buy")
                                .fontWeight(.bold)
                                .foregroundColor(.white)
                                .padding(.vertical, 15)
                                .padding(.horizontal, 70)
                                .background(Color.green)
                                .cornerRadius(25)
                        }
                        
                        Spacer()
                        
                        Button(action: {
                            if validateTransaction(isBuying: false) {
                                withAnimation {
                                    self.showConfirmation = true
                                    self.isBuying = false
                                    viewModel.sellStock(symbol: viewModel.details["ticker"].stringValue, quantity: Int(numberOfShares)!, price: viewModel.price["c"].doubleValue)
                                }
                            }
                        }) {
                            Text("Sell")
                                .fontWeight(.bold)
                                .foregroundColor(.white)
                                .padding(.vertical, 15)
                                .padding(.horizontal, 70)
                                .background(Color.green)
                                .cornerRadius(25)
                        }
                    }
                }
                .padding()
                .navigationBarItems(trailing: Button(action: {
                    dismiss()
                }) {
                    Image(systemName: "xmark")
                        .foregroundColor(.black)
                })
                .navigationBarTitle(Text(""), displayMode: .inline)
                .toast(isShowing: $showToast, text: toastText)
            }
        }
    }
    
    func validateTransaction(isBuying: Bool) -> Bool {
        guard let shares = Int(numberOfShares), shares > 0 else {
            showToast = true
            toastText = "Please enter a valid number of shares."
            return false
        }
        
        if isBuying {
            let totalCost = Double(shares) * viewModel.price["c"].doubleValue
            if totalCost > viewModel.balance {
                showToast = true
                toastText = "Insufficient funds to complete the purchase."
                return false
            }
        } else {
            let availableShares = viewModel.portfolio["quantity"].int ?? 0
            if shares > availableShares {
                showToast = true
                toastText = "You do not have enough shares to sell."
                return false
            }
        }
        
        return true
    }
}


