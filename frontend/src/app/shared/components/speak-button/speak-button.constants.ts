import { SpeakButtonAppearance } from './speak-button.types';

export const SPEAK_BUTTON_STYLES: Readonly<
  Record<SpeakButtonAppearance, { readonly button: string; readonly icon: string }>
> = {
  icon: { button: 'btn-icon size-8', icon: 'size-5' },
  'small-icon': { button: 'btn-icon size-7', icon: 'size-4' },
  text: { button: 'btn-secondary text-sm', icon: 'size-4' },
};
