import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { App } from '../App';

describe('CLUE HEIST End-to-End User Flows', () => {
  it('renders home screen, starts Practice Heist, reveals clue, and submits answer', async () => {
    render(<App />);

    expect(screen.getByText(/Four Clues\. One Shot\./i)).toBeInTheDocument();

    const quickPracticeBtn = screen.getByRole('button', { name: /Quick Practice/i });
    fireEvent.click(quickPracticeBtn);

    // Should now be on gameplay screen with Clue 1 revealed
    expect(screen.getByText(/Clue 1/i)).toBeInTheDocument();
    expect(screen.getAllByText(/100/i).length).toBeGreaterThan(0);

    // Unlock Clue 2
    const unlockBtn = screen.getByRole('button', { name: /Unlock Clue 2/i });
    fireEvent.click(unlockBtn);
    expect(screen.getByText(/Clue 2/i)).toBeInTheDocument();

    // Submit an answer via form submit
    const input = screen.getByLabelText(/Your Answer/i);
    fireEvent.change(input, { target: { value: 'Test Guess' } });
    fireEvent.submit(input.closest('form')!);

    // Round result screen should appear with Next Round button
    const nextBtn = await screen.findByRole('button', { name: /Next Round/i });
    expect(nextBtn).toBeInTheDocument();
  });
});
