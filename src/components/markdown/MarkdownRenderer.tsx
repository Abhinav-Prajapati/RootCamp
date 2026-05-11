import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ node, ...props }: any) => <h1 className="text-4xl font-semibold text-white mt-6 mb-3" {...props} />,
        h2: ({ node, ...props }: any) => <h2 className="text-3xl font-semibold text-white mt-5 mb-2" {...props} />,
        h3: ({ node, ...props }: any) => <h3 className="text-2xl font-semibold text-white mt-4 mb-2" {...props} />,
        h4: ({ node, ...props }: any) => <h4 className="text-xl font-semibold text-white mt-3 mb-2" {...props} />,
        h5: ({ node, ...props }: any) => <h5 className="text-lg font-semibold text-white mt-2 mb-1" {...props} />,
        h6: ({ node, ...props }: any) => <h6 className="text-base font-semibold text-white mt-2 mb-1" {...props} />,
        p: ({ node, ...props }: any) => <p className="text-gray-300 leading-relaxed mb-3" {...props} />,
        strong: ({ node, ...props }: any) => <strong className="font-semibold text-white" {...props} />,
        em: ({ node, ...props }: any) => <em className="italic text-gray-200" {...props} />,
        code: ({ node, inline, ...props }: any) =>
          inline ?
            <code className="font-ibm-plex text-green-400 bg-green-500/10 border border-green-500/20 px-1 py-0.5 rounded text-[13px]" {...props} /> :
            <code className="text-green-400 font-ibm-plex text-[13px] bg-green-400/10 border border-green-400/20 px-1.5 py-0.5 rounded-md" {...props} />,
        pre: ({ node, ...props }: any) => (
          <pre className="bg-[#0a0f1c] border border-blue-500/20 rounded-lg p-4 mb-3 overflow-x-auto" {...props} />
        ),
        ul: ({ node, ...props }: any) => <ul className="list-disc list-inside mb-3 space-y-1 ml-2" {...props} />,
        ol: ({ node, ...props }: any) => <ol className="list-decimal list-inside mb-3 space-y-1 ml-2" {...props} />,
        li: ({ node, ...props }: any) => <li className="text-gray-300" {...props} />,
        blockquote: ({ node, ...props }: any) => (
          <blockquote className="border-l-4 border-blue-500 pl-4 italic text-gray-400 my-3 bg-blue-500/10 py-2 pr-4 rounded-r" {...props} />
        ),
        a: ({ node, ...props }: any) => <a className="text-blue-400 hover:text-blue-300 underline" {...props} />,
        hr: () => <hr className="my-4 border-gray-700" />,
        table: ({ node, ...props }: any) => <table className="border-collapse border border-gray-700 my-3" {...props} />,
        thead: ({ node, ...props }: any) => <thead className="bg-gray-800" {...props} />,
        tbody: ({ node, ...props }: any) => <tbody {...props} />,
        tr: ({ node, ...props }: any) => <tr className="border border-gray-700" {...props} />,
        th: ({ node, ...props }: any) => <th className="border border-gray-700 px-3 py-2 text-left font-semibold text-white" {...props} />,
        td: ({ node, ...props }: any) => <td className="border border-gray-700 px-3 py-2 text-gray-300" {...props} />,
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
