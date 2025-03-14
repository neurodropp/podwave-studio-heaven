
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy text: ', err);
    return false;
  }
}

// Add a hook for using clipboard functionality
export function useClipboard() {
  return {
    copyToClipboard
  };
}
