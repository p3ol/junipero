import { ensureNode, getMarqueeRect, getMarqueeSelection } from '.';

describe('dom', () => {
  describe('ensureNode(container)', () => {
    it('should return the same element if passed as argument', () => {
      const elmt = document.createElement('a');
      expect(ensureNode(elmt)).toBe(elmt);
    });

    it('should return a new element if container is a string and is not found' +
      'in DOM', () => {
      expect(ensureNode('stuff')).toBeDefined();
    });

    it('should return an existing element if container is a string and it is ' +
      'found in DOM', () => {
      const body = document.body;
      expect(ensureNode('body')).toBe(body);
    });
  });

  describe('getMarqueeRect(x1, y1, x2, y2)', () => {
    it('should return the rect between two points in any direction', () => {
      expect(getMarqueeRect(10, 20, 5, 40))
        .toEqual({ left: 5, top: 20, right: 10, bottom: 40 });
    });
  });

  describe('getMarqueeSelection(container, rect, options)', () => {
    const layout: Record<string, [number, number, number, number]> = {
      row: [0, 0, 200, 100],
      col1: [0, 0, 100, 100],
      title: [0, 0, 100, 40],
      text: [0, 50, 100, 90],
      col2: [100, 0, 200, 100],
      button: [110, 10, 190, 50],
      footer: [0, 120, 200, 160],
    };

    const setup = (hidden: string[] = [], attribute = 'data-marquee-id') => {
      const container = document.createElement('div');

      Object.entries(layout).forEach(([id, [left, top, right, bottom]]) => {
        const element = document.createElement('div');
        element.setAttribute(attribute, id);
        element.getBoundingClientRect = () => ({
          left, top, right, bottom, x: left, y: top,
          width: right - left, height: bottom - top,
        }) as DOMRect;
        Object.defineProperty(element, 'offsetParent', {
          get: () => hidden.includes(id) ? null : container,
        });
        container.appendChild(element);
      });

      return container;
    };

    it('should select every item touched by the box, in DOM order', () => {
      expect(getMarqueeSelection(setup(), getMarqueeRect(-10, -10, 50, 130)))
        .toEqual(['row', 'col1', 'title', 'text', 'footer']);
    });

    it('should not select the items containing the whole box', () => {
      const container = setup();

      expect(getMarqueeSelection(container, getMarqueeRect(10, 10, 50, 60)))
        .toEqual(['title', 'text']);
      expect(getMarqueeSelection(container, getMarqueeRect(50, 30, 150, 60)))
        .toEqual(['col1', 'title', 'text', 'col2', 'button']);
      expect(getMarqueeSelection(container, getMarqueeRect(10, 10, 20, 20)))
        .toEqual([]);
    });

    it('should ignore hidden items', () => {
      expect(getMarqueeSelection(
        setup(['footer', 'text']),
        getMarqueeRect(-10, -10, 50, 130),
      )).toEqual(['row', 'col1', 'title']);
    });

    it('should use a custom selector and id getter', () => {
      expect(getMarqueeSelection(
        setup([], 'data-oak-id'),
        getMarqueeRect(-10, 130, 20, 140),
        {
          selector: '[data-oak-id]',
          getId: element => element.getAttribute('data-oak-id'),
        },
      )).toEqual(['footer']);
    });
  });
});
