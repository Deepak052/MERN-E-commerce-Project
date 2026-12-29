import { FiLoader } from 'react-icons/fi';

const Loader = ({ fullPage = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4 text-primary-500">
      <FiLoader className="h-10 w-10 animate-spin" />
      <span className="text-sm font-medium text-gray-400">Loading...</span>
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        {content}
      </div>
    );
  }

  return <div className="py-12 flex justify-center">{content}</div>;
};

export default Loader;
