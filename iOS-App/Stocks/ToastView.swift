//
//  ToastView.swift
//  Stocks
//
//  Created by Chris Zhang on 2024/5/2.
//

import SwiftUI

struct ToastView: View {
    var text: String

    var body: some View {
        Text(text)
            .padding()
            .background(Color.gray)
            .foregroundColor(.white)
            .cornerRadius(10)
            .shadow(radius: 10)
            .frame(maxWidth: .infinity)
            .padding(.horizontal)
    }
}
extension View {
    func toast(isShowing: Binding<Bool>, text: String) -> some View {
        self.overlay(
            GeometryReader { geometry in
                if isShowing.wrappedValue {
                    VStack {
                        Spacer()
                        ToastView(text: text)
                            .transition(.move(edge: .bottom))  // Slides in and out from the bottom
                    }
                    .frame(width: geometry.size.width, height: geometry.size.height, alignment: .bottom)
                    .onAppear {
                        DispatchQueue.main.asyncAfter(deadline: .now() + 1) { // Toast displays for 1 second
                            withAnimation {
                                isShowing.wrappedValue = false
                            }
                        }
                    }
                }
            }
        )
    }
}
