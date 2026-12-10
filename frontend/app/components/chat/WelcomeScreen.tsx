
import {
  BrainCircuit,
  FileText,
  Search,
  Sparkles,
  Clock3,
} from "lucide-react";

type WelcomeScreenProps = {
  onSelectPrompt: (prompt: string) => void;
};

const suggestions = [
  {
    icon: FileText,
    title: "Summarize a document",
    description: "Get the key points from a lengthy document.",
  },
  {
    icon: Search,
    title: "Find specific information",
    description: "Search across your organization's knowledge.",
  },
  {
    icon: Sparkles,
    title: "Explain a complex topic",
    description: "Understand technical concepts in simple terms.",
  },
];

export default function WelcomeScreen({
  onSelectPrompt,
}: WelcomeScreenProps) {
  return (
    <div className="w-full">
      <div className="mb-10 text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-xl border border-[#303030] bg-[#181818]">
          <BrainCircuit
            size={27}
            strokeWidth={1.5}
            className="text-[#d4d4d4]"
          />
        </div>

        <h2 className="text-2xl font-semibold tracking-tight text-[#f5f5f5] sm:text-[28px]">
          Your knowledge, connected.
        </h2>

        <p className="mx-auto mt-3 max-w-lg text-[13px] leading-6 text-[#85858d]">
          Ask questions, explore your documents, and get accurate
          answers powered by your organization's knowledge base.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {suggestions.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.title}
              type="button"
              onClick={() => onSelectPrompt(item.title)}
              className="rounded-lg border border-[#292929] bg-[#111111] p-4 text-left transition-colors hover:border-[#454545] hover:bg-[#181818]"
            >
              <Icon
                size={18}
                strokeWidth={1.7}
                className="mb-5 text-[#a1a1aa]"
              />

              <p className="text-[13px] font-medium text-[#e5e5e5]">
                {item.title}
              </p>

              <p className="mt-2 text-xs leading-5 text-[#85858d]">
                {item.description}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-center gap-2 text-[11px] text-[#666666]">
        <Clock3 size={13} />
        Your conversations will appear here.
      </div>
    </div>
  );
}
