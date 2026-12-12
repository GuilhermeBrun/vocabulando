import { isDeckKey, playOnce } from './study-deck.utils';

function key(init: KeyboardEventInit, target: Element = document.body): KeyboardEvent {
  const event = new KeyboardEvent('keydown', init);
  Object.defineProperty(event, 'target', { value: target });
  return event;
}

describe('isDeckKey', () => {
  it('aceita a seta sozinha e ignora atalhos e campos de texto', () => {
    expect(isDeckKey(key({ key: 'ArrowRight' }))).toBe(true);
    expect(isDeckKey(key({ key: 'ArrowRight', ctrlKey: true }))).toBe(false);
    expect(isDeckKey(key({ key: 'ArrowLeft' }, document.createElement('input')))).toBe(false);
  });
});

describe('playOnce', () => {
  afterEach(() => vi.restoreAllMocks());

  it('sem animação no CSS, avisa na hora', () => {
    const element = document.createElement('div');
    const done = vi.fn();

    playOnce(element, 'ficha-sai', done);

    expect(element.classList).toContain('ficha-sai');
    expect(done).toHaveBeenCalledOnce();
  });

  it('com animação, avisa só quando a animação do próprio elemento termina', () => {
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      animationName: 'ficha-sai',
    } as CSSStyleDeclaration);
    const element = document.createElement('div');
    const child = document.createElement('span');
    element.append(child);
    const done = vi.fn();

    playOnce(element, 'ficha-sai', done);
    child.dispatchEvent(new Event('animationend', { bubbles: true }));
    expect(done).not.toHaveBeenCalled();

    element.dispatchEvent(new Event('animationcancel'));
    element.dispatchEvent(new Event('animationend'));
    expect(done).toHaveBeenCalledOnce();
  });
});
