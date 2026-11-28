// Heading with a white condensed word and a red script word, like the portfolio theme.
const SectionTitle = ({ lead, accent }) => {
  return (
    <h2 className="heading">
      {lead} <span className="font-script normal-case text-accent">{accent}</span>
    </h2>
  );
};

export default SectionTitle;
