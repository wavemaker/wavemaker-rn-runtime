import React from 'react';

export interface PicturePluginService {
  EXPOImage: any;
}

const PicturePluginContext = React.createContext<PicturePluginService>(null as any);

export const PicturePluginProvider = PicturePluginContext.Provider;
export const PicturePluginConsumer = PicturePluginContext.Consumer;
