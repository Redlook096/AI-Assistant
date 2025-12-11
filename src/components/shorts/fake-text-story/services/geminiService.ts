export const generateStoryContent = async (topic: string): Promise<any[]> => {
  try {
    const response = await fetch('/api/ai-shorts/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'text_story',
        topic
      })
    });

    if (!response.ok) throw new Error('Generation failed');
    const data = await response.json();
    return data.messages;
  } catch (error) {
    console.error("Error generating story:", error);
    throw error;
  }
};

export const generateWYRContent = async (topic: string): Promise<{ optionA: string, optionB: string, percentageA: number }> => {
  try {
    const response = await fetch('/api/ai-shorts/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'would_you_rather',
        topic
      })
    });

    if (!response.ok) throw new Error('Generation failed');
    return await response.json();
  } catch (error) {
    console.error("Error generating WYR:", error);
    throw error;
  }
};





