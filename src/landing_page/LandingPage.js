import React from "react";

function LandingPage() {
  return (
    <div className="bg-[#080e1a] text-white min-h-screen">
      
      {/* Navbar */}
      <header className="fixed top-0 w-full flex justify-between items-center px-6 h-16 bg-[#080e1a]">
        <h1 className="text-xl font-bold text-cyan-400">AI Analyzer</h1>
        <nav className="flex gap-6">
          <a href="#" className="text-cyan-400">Home</a>
          <a href="#">Upload</a>
          <a href="#">Dashboard</a>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="pt-24 px-6 text-center">
        <h1 className="text-5xl font-bold">
          AI Contract <span className="text-cyan-400">Risk Analyzer</span>
        </h1>

        <p className="mt-6 text-gray-400">
          Upload contracts and detect risks using AI.
        </p>

        <button className="mt-6 px-6 py-3 bg-cyan-400 text-black rounded-lg font-bold">
          Analyze Contract
        </button>
      </section>

      {/* Features */}
      <section className="mt-20 px-6 grid md:grid-cols-3 gap-6">
        
        <div className="p-6 bg-gray-800 rounded-xl">
          <h3 className="text-xl font-bold text-cyan-400">Risk Detection</h3>
          <p className="text-gray-400 mt-2">
            Detect risky clauses automatically.
          </p>
        </div>

        <div className="p-6 bg-gray-800 rounded-xl">
          <h3 className="text-xl font-bold text-cyan-400">Clause Analysis</h3>
          <p className="text-gray-400 mt-2">
            Analyze contract clauses deeply.
          </p>
        </div>

        <div className="p-6 bg-gray-800 rounded-xl">
          <h3 className="text-xl font-bold text-cyan-400">AI Insights</h3>
          <p className="text-gray-400 mt-2">
            Get suggestions and improvements.
          </p>
        </div>

      </section>

    </div>
  );
}

export default LandingPage;