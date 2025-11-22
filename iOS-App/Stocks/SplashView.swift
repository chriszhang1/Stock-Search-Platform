import SwiftUI

struct SplashView: View {
    @Binding var state: ContainerView.AppState
    @State private var scale = CGSize(width: 1.0, height: 1.0)
    @State private var opacity = 1.0
    var body: some View {
        ZStack {
            Color(.systemGray6).ignoresSafeArea()
            
            ZStack {
                Image("icon")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 300)
            }
            .scaleEffect(scale)
            
        }
        .opacity(opacity)
        .onAppear {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.7, execute: {
                withAnimation(.easeIn(duration: 0.30)) {
                    scale = CGSize(width: 50, height: 50)
                    opacity = 0
                    state = .content
                }
            })
        }
    }
}

#Preview {
    SplashView(state: .constant(.splash))
}
