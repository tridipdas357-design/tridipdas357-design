import { Download, ExternalLink } from 'lucide-react';

interface ReadmeAssetCardProps {
  filename: string;
  title: string;
  description: string;
  url: string;
  onDownload: (url: string, filename: string) => void;
}

export function ReadmeAssetCard({
  filename,
  title,
  description,
  url,
  onDownload,
}: ReadmeAssetCardProps) {
  return (
    <div className="border border-[#243354] bg-[#0F1729] rounded-md overflow-hidden flex flex-col">
      <div className="bg-[#090E1A] p-3 border-b border-[#243354] flex items-center justify-center min-h-[120px]">
        <img
          src={url}
          alt={title}
          className="w-full h-auto rounded-sm block"
          loading="lazy"
        />
      </div>
      <div className="p-4 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-xs text-[#4DA8DA] truncate">assets/{filename}</p>
          <p className="font-display text-sm font-semibold text-[#F1F5FA] mt-0.5 truncate">{title}</p>
          <p className="text-xs text-[#93A4BE] mt-0.5">{description}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            title="Open raw SVG"
            aria-label={`Open ${filename} in new tab`}
            className="p-2 text-[#93A4BE] hover:text-[#F1F5FA] border border-[#243354] hover:border-[#4DA8DA] rounded-md transition-colors"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => onDownload(url, filename)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#F1F5FA] bg-[#E85D4A] hover:bg-[#F27665] rounded-md transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
