import { useState, useEffect } from "react";
import type { SearchResults, Repo, User } from "../types";
import formateLateUpdate from "../utils/formateDate";

export const useSearchResults = (searchUser: string) => {
  const [searchResults, setSearchResults] = useState<SearchResults[]>([]);

  useEffect(() => {
    if (!searchUser) return;

    const controller = new AbortController();

    fetch(`https://api.github.com/search/users?q=${searchUser}&per_page=4`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Failed to fetch search results.");

        return response.json();
      })
      .then((data) => {
        const results: SearchResults[] = data.items.map((result: any) => ({
          id: result.id,
          username: result.login,
          avatar: result.avatar_url,
          url: result.url,
        }));

        setSearchResults(results);
      })
      .catch((error) => {
        if (error.name !== "AbortError") console.log(error);
      });

    return () => {
      controller.abort();
    };
  }, [searchUser]);

  return { searchResults };
};

export const useFetchData = (username: string) => {
  const [userInfo, setUserInfo] = useState<User>({
    username: "",
    avatar: "",
    bio: "",
    followers: null,
    following: null,
    location: "",
  });

  const [userRepos, setUserRepos] = useState<Repo[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`https://api.github.com/users/${username}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Failed to fetch GitHub user info.");

        return response.json();
      })
      .then((data) => {
        setUserInfo({
          username: data.name,
          avatar: data.avatar_url,
          bio: data.bio,
          followers: data.followers,
          following: data.following,
          location: data.location,
        });
      })
      .catch((error) => {
        if (error.name !== "AbortError") console.log(error);
      });

    return () => {
      controller.abort();
    };
  }, [username]);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`https://api.github.com/users/${username}/repos`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok)
          throw new Error("Failed to fetch GitHub user repositories.");

        return response.json();
      })
      .then((data) => {
        const repos: Repo[] = data.map((repo: any) => ({
          id: repo.id,
          name: repo.name,
          url: repo.html_url,
          description: repo.description,
          license: repo.license?.name,
          forks: repo.forks,
          stars: repo.watchers,
          lastUpdated: formateLateUpdate(repo.updated_at),
        }));

        setUserRepos(repos);
      })
      .catch((error) => {
        if (error.name !== "AbortError") console.log(error);
      });

    return () => {
      controller.abort();
    };
  }, [username]);

  return { userInfo, userRepos };
};
