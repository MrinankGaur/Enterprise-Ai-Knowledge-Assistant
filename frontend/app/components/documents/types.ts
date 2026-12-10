
import type { Document } from "../../../lib/api";

export type DocumentsHeaderProps = {
  loading: boolean;
  onRefresh: () => void;
};

export type DocumentToolbarProps = {
  count: number;
  search: string;
  onSearchChange: (value: string) => void;
};

export type DocumentCardProps = {
  document: Document;
};

export type DocumentGridProps = {
  documents: Document[];
  loading: boolean;
};
