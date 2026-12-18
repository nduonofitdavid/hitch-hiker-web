const RecordReference = ({ label, value }: { label: string; value: string }) => <p className="mt-1.5 break-all text-[11px] leading-5 text-secondary-text"><span className="mr-1 font-medium">{label}</span><span className="font-mono">{value}</span></p>;

export default RecordReference;
