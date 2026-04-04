'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="border-b border-dark-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-red to-secondary-blue 
                           bg-clip-text text-transparent">
                PayOut
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link 
                href="/auth/startup/login"
                className="text-gray-300 hover:text-white transition-colors"
              >
                Login
              </Link>
              <Link 
                href="/auth/startup/signup"
                className="btn-primary"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Connect <span className="bg-gradient-to-r from-primary-red to-secondary-blue 
                                   bg-clip-text text-transparent">
              Startups
            </span> with <span className="bg-gradient-to-r from-secondary-blue to-primary-red 
                                        bg-clip-text text-transparent">
              Investors
            </span>
          </h1>
          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
            Revolutionary platform connecting innovative startups with investors. 
            Raise funding, discover opportunities, and build the future.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/startup/signup" className="btn-primary text-lg px-8 py-4">
              Launch Your Startup
            </Link>
            <Link href="/auth/investor/signup" className="btn-secondary text-lg px-8 py-4">
              Become an Investor
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Why Choose PayOut?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="card text-center">
            <div className="text-5xl mb-4">🚀</div>
            <h3 className="text-xl font-bold mb-2">For Startups</h3>
            <p className="text-gray-400">
              List your startup, attract investors, and raise funding to grow your business.
            </p>
          </div>
          <div className="card text-center">
            <div className="text-5xl mb-4">💼</div>
            <h3 className="text-xl font-bold mb-2">For Investors</h3>
            <p className="text-gray-400">
              Discover innovative startups, invest early, and build your portfolio.
            </p>
          </div>
          <div className="card text-center">
            <div className="text-5xl mb-4">⚡</div>
            <h3 className="text-xl font-bold mb-2">Boost Visibility</h3>
            <p className="text-gray-400">
              Premium features to increase your startup's visibility and attract more investors.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="card text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-gray-400 mb-8">
            Join thousands of startups and investors on PayOut today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/startup/signup" className="btn-primary px-8 py-3">
              I'm a Startup Founder
            </Link>
            <Link href="/auth/investor/signup" className="btn-secondary px-8 py-3">
              I'm an Investor
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-dark-600 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-gray-400">
            © 2024 PayOut. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
