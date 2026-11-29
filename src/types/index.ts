export type SearchResults = {
  id?: number;
  username: string;
  avatar: string;
  url?: string;
};

export interface User extends SearchResults {
  bio: string | null;
  followers: number;
  following: number;
  location: string | null;
}

export type HeroProps = {
  userInfo: User | null;
  searchUser: string;
  searchResults: SearchResults[];
  handleSearchUser: React.ChangeEventHandler<HTMLInputElement>;
  handleGetUser: (username: string) => void;
};

export type Repo = {
  id: number;
  name: string;
  url: string;
  description: string | null;
  license: string | null;
  forks: number;
  stars: number;
  lastUpdated: string;
};

export type RepoProps = {
  userRepos: Repo[];
};
