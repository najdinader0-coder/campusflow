import { configForPreset } from '../screens/app/PrintingScreen';
import { printingPrice } from '../services/printing';

describe('Print Lab service presets', () => {
  it('preselects black-and-white printing', () => expect(configForPreset('black-white').color).toBe(false));
  it('preselects color printing', () => expect(configForPreset('color').color).toBe(true));
  it('preselects spiral binding and uses centralized pricing', () => {
    const config = { ...configForPreset('binding'), documentName: 'Thesis', pages: 10, copies: 1 };
    expect(config.binding).toBe('spiral');
    expect(printingPrice(config)).toBe(230);
  });
});
