// A payment dot travels from the customer to the bank, with each stop lighting up in turn.

const nodes = ["Card / UPI", "Payment app", "Gateway", "Bank"];
const architecture = ["Tokenisation", "3-D Secure", "Settlement", "Reconciliation"];

const PaymentFlow = () => {
  return (
    <div>
      <div className="relative flex items-start justify-between px-1">
        <div className="absolute left-3 right-3 top-[7px] h-0.5 bg-line" />
        {[0, 1, 2].map((i) => (
          <span key={i} className="flow-dot" style={{ "--i": i }} />
        ))}
        {nodes.map((node, i) => (
          <div key={node} className="relative flex flex-col items-center gap-2">
            <span className="flow-node" style={{ "--i": i }} />
            <span className="text-[11px] font-medium text-ink">{node}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {architecture.map((item) => (
          <span key={item} className="chip">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};

export default PaymentFlow;
