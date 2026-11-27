'use client';
import { useApi } from '@/lib/use-api';
import { Empty, ErrorBox, FileList, type FileItem, Loading, PageHeader } from '@/components/ui';

export default function DocumentCenter() {
  const { data, error, loading } = useApi<{ items: FileItem[] }>('/portal/documents');
  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? 'Could not load files'} />;
  return (
    <>
      <PageHeader title="Document Center" subtitle="Shared documents and files addressed to you." />
      {data.items.length === 0 ? <Empty title="No documents yet" /> : <FileList items={data.items} kind="document" />}
    </>
  );
}
