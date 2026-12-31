export interface ICodeInputProps {
  label: string;
  value: string;
  readOnly?: boolean;
  onChange: (value: string) => void;
}
