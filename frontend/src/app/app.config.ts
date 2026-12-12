import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { environment } from '@env/environment';
import { MockWordsApi, WordsApi } from '@shared/data-access';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Sem back no ar, o jogo usa o banco de palavras local (ver environment.useMock).
    environment.useMock ? { provide: WordsApi, useExisting: MockWordsApi } : [],
  ],
};
