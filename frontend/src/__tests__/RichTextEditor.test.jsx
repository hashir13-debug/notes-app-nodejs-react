import { render, screen, fireEvent } from '@testing-library/react';
import RichTextEditor from '../components/RichTextEditor';

describe('RichTextEditor', () => {
  test('renders formatting toolbar and emits content changes', () => {
    const handleChange = jest.fn();
    render(<RichTextEditor value="<p>Initial</p>" onChange={handleChange} />);

    expect(screen.getByRole('toolbar', { name: /Rich text formatting/i })).toBeInTheDocument();
    expect(screen.getByTitle('Bold')).toBeInTheDocument();
    expect(screen.getByTitle('Italic')).toBeInTheDocument();

    const textbox = screen.getByRole('textbox', { name: /Note content/i });
    fireEvent.input(textbox, { currentTarget: { innerHTML: '<p>Updated</p>' } });
    expect(handleChange).toHaveBeenCalled();
  });
});
