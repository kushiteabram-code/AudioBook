export interface Track {
  title: string;
  url: string;
}

export interface Chapter extends Track {
  subChapters?: Chapter[];
}
