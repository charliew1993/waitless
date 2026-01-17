export default function Footer() {
  return (
    <footer className="bg-gray-100 border-t border-gray-200 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Data Sources
            </h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>
                Wait time data: NHS England Referral to Treatment (RTT) Statistics
              </li>
              <li>
                Quality ratings: Care Quality Commission (CQC)
              </li>
              <li>
                Self-pay prices: Provider websites (indicative only)
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Important Notice
            </h3>
            <p className="text-sm text-gray-600">
              This tool provides indicative information to help compare NHS providers.
              Wait times and prices may vary. Always verify current information
              directly with the provider. This is not medical advice - please consult
              your GP for referral decisions.
            </p>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-gray-200 text-center text-sm text-gray-500">
          <p>
            WaitLess - NHS Wait Time Comparison Tool
          </p>
          <p className="mt-1">
            Data for demonstration purposes only. Not for clinical decision-making.
          </p>
        </div>
      </div>
    </footer>
  );
}
