import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';

import { environment } from '../environments/environment';
import { MockWordsApi } from './words/mock-words-api';
import { WordsApi } from './words/words-api';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Sem back no ar, o jogo usa o banco de palavras local (ver environment.useMock).
    environment.useMock ? { provide: WordsApi, useExisting: MockWordsApi } : [],
  ],
};
