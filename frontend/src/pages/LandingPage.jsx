const LandingPage = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen bg-[#101622] font-['Lexend',sans-serif]">
      {/* Header */}
      <header className="flex items-center justify-between px-4 sm:px-8 md:px-16 lg:px-24 xl:px-40 py-3">
        <div className="flex items-center gap-4 text-white">
          <div className="w-6 h-6 text-[#4A90E2]">
            <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path d="M13.8261 17.4264C16.7203 18.1174 20.2244 18.5217 24 18.5217C27.7756 18.5217 31.2797 18.1174 34.1739 17.4264C36.9144 16.7722 39.9967 15.2331 41.3563 14.1648L24.8486 40.6391C24.4571 41.267 23.5429 41.267 23.1514 40.6391L6.64374 14.1648C8.00331 15.2331 11.0856 16.7722 13.8261 17.4264Z" fill="currentColor"/>
              <path clipRule="evenodd" d="M39.998 12.236C39.9944 12.2537 39.9875 12.2845 39.9748 12.3294C39.9436 12.4399 39.8949 12.5741 39.8346 12.7175C39.8168 12.7597 39.7989 12.8007 39.7813 12.8398C38.5103 13.7113 35.9788 14.9393 33.7095 15.4811C30.9875 16.131 27.6413 16.5217 24 16.5217C20.3587 16.5217 17.0125 16.131 14.2905 15.4811C12.0012 14.9346 9.44505 13.6897 8.18538 12.8168C8.17384 12.7925 8.16216 12.767 8.15052 12.7408C8.09919 12.6249 8.05721 12.5114 8.02977 12.411C8.00356 12.3152 8.00039 12.2667 8.00004 12.2612C8.00004 12.261 8 12.2607 8.00004 12.2612C8.00004 12.2359 8.0104 11.9233 8.68485 11.3686C9.34546 10.8254 10.4222 10.2469 11.9291 9.72276C14.9242 8.68098 19.1919 8 24 8C28.8081 8 33.0758 8.68098 36.0709 9.72276C37.5778 10.2469 38.6545 10.8254 39.3151 11.3686C39.9006 11.8501 39.9857 12.1489 39.998 12.236ZM4.95178 15.2312L21.4543 41.6973C22.6288 43.5809 25.3712 43.5809 26.5457 41.6973L43.0534 15.223C43.0709 15.1948 43.0878 15.1662 43.104 15.1371L41.3563 14.1648C43.104 15.1371 43.1038 15.1374 43.104 15.1371L43.1051 15.135L43.1065 15.1325L43.1101 15.1261L43.1199 15.1082C43.1276 15.094 43.1377 15.0754 43.1497 15.0527C43.1738 15.0075 43.2062 14.9455 43.244 14.8701C43.319 14.7208 43.4196 14.511 43.5217 14.2683C43.6901 13.8679 44 13.0689 44 12.2609C44 10.5573 43.003 9.22254 41.8558 8.2791C40.6947 7.32427 39.1354 6.55361 37.385 5.94477C33.8654 4.72057 29.133 4 24 4C18.867 4 14.1346 4.72057 10.615 5.94478C8.86463 6.55361 7.30529 7.32428 6.14419 8.27911C4.99695 9.22255 3.99999 10.5573 3.99999 12.2609C3.99999 13.1275 4.29264 13.9078 4.49321 14.3607C4.60375 14.6102 4.71348 14.8196 4.79687 14.9689C4.83898 15.0444 4.87547 15.1065 4.9035 15.1529C4.91754 15.1762 4.92954 15.1957 4.93916 15.2111L4.94662 15.223L4.95178 15.2312ZM35.9868 18.996L24 38.22L12.0131 18.996C12.4661 19.1391 12.9179 19.2658 13.3617 19.3718C16.4281 20.1039 20.0901 20.5217 24 20.5217C27.9099 20.5217 31.5719 20.1039 34.6383 19.3718C35.082 19.2658 35.5339 19.1391 35.9868 18.996Z" fill="currentColor" fillRule="evenodd"/>
            </svg>
          </div>
          <h2 className="text-xl font-bold leading-tight tracking-tight">Sleep Coach</h2>
        </div>
        <button 
          onClick={onGetStarted}
          className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-[#4A90E2]/20 text-[#4A90E2] text-sm font-bold leading-normal tracking-wide hover:bg-[#4A90E2]/30 transition-colors"
        >
          <span className="truncate">Log In</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="px-4 sm:px-8 md:px-16 lg:px-24 xl:px-40 max-w-[960px] mx-auto">
        {/* Hero Section */}
        <div className="flex flex-col gap-10 lg:gap-16 py-10 lg:py-20 text-center items-center">
          <div className="flex flex-col gap-6 w-full max-w-3xl">
            <div className="flex flex-col gap-3">
              <h1 className="text-4xl sm:text-5xl font-black leading-tight tracking-tight text-white">
                Regain Your Focus. Reclaim Your Sleep.
              </h1>
              <h2 className="text-base sm:text-lg font-normal leading-normal text-[#92a4c9]">
                Your personal AI assistant for building healthier sleep habits and boosting productivity through better rest.
              </h2>
            </div>
            <div className="flex justify-center">
              <button 
                onClick={onGetStarted}
                className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-6 bg-[#4A90E2] text-white text-base font-bold leading-normal tracking-wide hover:bg-[#4A90E2]/90 focus:ring-4 focus:ring-[#4A90E2]/40 transition-all"
              >
                <span className="truncate">Start My Journey</span>
              </button>
            </div>
          </div>
          
          {/* Hero Image */}
          <div 
            className="w-full bg-center bg-no-repeat aspect-video bg-cover rounded-xl max-w-4xl" 
            style={{
              backgroundImage: 'linear-gradient(135deg, #192233 0%, #2a3f5f 100%)',
              backgroundPosition: 'center 30%'
            }}
          >
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-6xl sm:text-8xl">🌙</div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="flex flex-col gap-10 py-10">
          <div className="flex flex-col gap-4 text-center items-center">
            <h3 className="text-3xl font-bold leading-tight tracking-tight text-white max-w-[720px]">
              Transform Your Sleep & Productivity
            </h3>
            <p className="text-base font-normal leading-normal max-w-[720px] text-[#92a4c9]">
              Our AI-powered tools help you understand your patterns, improve sleep quality, and boost daily performance.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Sleep Tracking */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#324467] bg-[#192233] p-6">
              <div className="text-[#4A90E2] text-3xl">
                😴
              </div>
              <div className="flex flex-col gap-1">
                <h4 className="text-lg font-bold leading-tight text-white">Smart Sleep Tracking</h4>
                <p className="text-sm font-normal leading-normal text-[#92a4c9]">
                  Automatic duration calculation and AI quality predictions based on sleep science.
                </p>
              </div>
            </div>

            {/* Productivity Analytics */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#324467] bg-[#192233] p-6">
              <div className="text-[#4A90E2] text-3xl">
                📊
              </div>
              <div className="flex flex-col gap-1">
                <h4 className="text-lg font-bold leading-tight text-white">Data Insights & Predictions</h4>
                <p className="text-sm font-normal leading-normal text-[#92a4c9]">
                  Discover correlations between sleep and productivity with actionable analytics.
                </p>
              </div>
            </div>

            {/* AI Text Coach */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#324467] bg-[#192233] p-6">
              <div className="text-[#4A90E2] text-3xl">
                💬
              </div>
              <div className="flex flex-col gap-1">
                <h4 className="text-lg font-bold leading-tight text-white">AI Chat Assistant</h4>
                <p className="text-sm font-normal leading-normal text-[#92a4c9]">
                  Get instant personalized recommendations about sleep hygiene and productivity.
                </p>
              </div>
            </div>

            {/* AI Voice Coach */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#324467] bg-[#192233] p-6">
              <div className="text-[#4A90E2] text-3xl">
                🎙️
              </div>
              <div className="flex flex-col gap-1">
                <h4 className="text-lg font-bold leading-tight text-white">Voice-Powered Coaching</h4>
                <p className="text-sm font-normal leading-normal text-[#92a4c9]">
                  Natural conversations with AI sleep expert powered by ElevenLabs.
                </p>
              </div>
            </div>

            {/* Predictive Insights */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#324467] bg-[#192233] p-6">
              <div className="text-[#4A90E2] text-3xl">
                🔮
              </div>
              <div className="flex flex-col gap-1">
                <h4 className="text-lg font-bold leading-tight text-white">Predictive Analytics</h4>
                <p className="text-sm font-normal leading-normal text-[#92a4c9]">
                  AI predicts low-focus days and provides preventive strategies.
                </p>
              </div>
            </div>

            {/* Visual Dashboard */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#324467] bg-[#192233] p-6">
              <div className="text-[#4A90E2] text-3xl">
                📈
              </div>
              <div className="flex flex-col gap-1">
                <h4 className="text-lg font-bold leading-tight text-white">Visual Dashboard</h4>
                <p className="text-sm font-normal leading-normal text-[#92a4c9]">
                  Beautiful charts showing trends with flexible date range selection.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="flex flex-col items-center gap-4 py-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-white text-center">
            Ready to Transform Your Sleep?
          </h2>
          <p className="text-lg text-[#92a4c9] text-center max-w-2xl">
            Start tracking today and unlock personalized AI-powered insights
          </p>
          <button
            onClick={onGetStarted}
            className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-6 bg-[#4A90E2] text-white text-base font-bold leading-normal tracking-wide hover:bg-[#4A90E2]/90 focus:ring-4 focus:ring-[#4A90E2]/40 transition-all"
          >
            <span className="truncate">🌟 Start Your Journey Now</span>
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#324467] py-6">
        <div className="px-4 text-center text-[#92a4c9] text-sm">
          <p>😴 Sleep & Productivity Coach - Powered by AI</p>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
