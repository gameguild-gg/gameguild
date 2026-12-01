export interface Sdl3PortPreparationOptions {
  readonly emsdkDirectory: string;
  readonly expectedEmsdkVersion: string;
  readonly expectedDescriptorHash: string;
}

export interface Sdl3PortPreparation {
  readonly version: string;
  readonly sourceDirectory: string;
  readonly archiveUrl: string;
  readonly archiveSha512: string;
  readonly descriptorHash: string;
  readonly mouseSourceHashBefore: string;
  readonly mouseSourceHashAfter: string;
  readonly changed: boolean;
}

export type PrepareSdl3Port = (options: Sdl3PortPreparationOptions) => Sdl3PortPreparation;
export type PatchSdl3Source = (sourceDirectory: string) => boolean;
