export type InputParts = {
  fileText: string;
  argText: string;
  stdinText: string;
};

export type PreparedInput = {
  text: string;
  wasTruncated: boolean;
};

export function combineInput({ fileText, argText, stdinText }: InputParts): string {
  return [fileText, argText, stdinText].filter(Boolean).join("\n\n");
}

export function prepareInput(input: string, maxChars: number): PreparedInput {
  if (input.length > maxChars) {
    return {
      text: input.slice(0, maxChars),
      wasTruncated: true
    };
  }

  return {
    text: input,
    wasTruncated: false
  };
}
