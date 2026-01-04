import { describe, it, expect, vi } from 'vitest';
import type { CommandProps } from '@tiptap/core';
import { FontSizeExtension } from './font-size.extension';

describe('FontSize extension', () => {
  it('renders and parses fontSize attribute', () => {
    const attrs = FontSizeExtension.config.addGlobalAttributes?.call({
      name: FontSizeExtension.name,
      options: FontSizeExtension.options,
      storage: FontSizeExtension.storage as any,
      extensions: [],
      parent: FontSizeExtension.parent?.config.addGlobalAttributes,
    } as any);
    const fontSizeAttr = attrs?.[0]?.attributes?.['fontSize'];
    if (!fontSizeAttr || !fontSizeAttr.renderHTML || !fontSizeAttr.parseHTML) {
      throw new Error('fontSize attribute not found');
    }

    const html = fontSizeAttr.renderHTML({ fontSize: '18px' })!;
    expect(html).toEqual({ style: 'font-size: 18px' });

    const empty = fontSizeAttr.renderHTML({})!;
    expect(empty).toEqual({});

    const parsed = fontSizeAttr.parseHTML({
      style: { fontSize: '20px' },
    } as HTMLElement);
    expect(parsed).toBe('20px');
  });

  it('sets and unsets font size via commands', () => {
    const commands = FontSizeExtension.config.addCommands?.call({
      name: FontSizeExtension.name,
      options: FontSizeExtension.options,
      storage: FontSizeExtension.storage as any,
      editor: {} as any,
      type: null,
      parent: FontSizeExtension.parent?.config.addCommands,
    } as any);

    const chain = {
      setMark: vi.fn(() => chain),
      removeEmptyTextStyle: vi.fn(() => chain),
      run: vi.fn(() => true),
    } as any;

    const canFn: CommandProps['can'] = () => ({}) as any;
    const props: CommandProps = {
      chain: () => chain as any,
      editor: {} as any,
      tr: {} as any,
      commands: {} as any,
      can: canFn,
      state: {} as any,
      dispatch: vi.fn(),
      view: {} as any,
    };

    commands?.setFontSize?.('22px')?.(props);
    expect(chain.setMark).toHaveBeenCalledWith('textStyle', {
      fontSize: '22px',
    });
    expect(chain.run).toHaveBeenCalled();

    chain.setMark.mockClear();
    chain.run.mockClear();
    chain.removeEmptyTextStyle.mockClear();

    commands?.unsetFontSize?.()?.(props);
    expect(chain.setMark).toHaveBeenCalledWith('textStyle', { fontSize: null });
    expect(chain.removeEmptyTextStyle).toHaveBeenCalled();
    expect(chain.run).toHaveBeenCalled();
  });
});
