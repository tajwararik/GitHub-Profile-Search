import { useState, useEffect } from "react";
import type { SearchResults, Repo, User } from "../types";
import formateLateUpdate from "../utils/formateDate";

export const useSearchResults = (searchUser: string) => {
  const [searchResults, setSearchResults] = useState<SearchResults[]>([]);

  useEffect(() => {
    if (!searchUser.trim()) {
      setSearchResults([]);
      return;
    }

    const controller = new AbortController();

    const timerId = setTimeout(() => {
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
    }, 300);

    return () => {
      clearTimeout(timerId);
      controller.abort();
    };
  }, [searchUser]);

  return { searchResults };
};

export const useFetchData = (username: string) => {
  const [userInfo, setUserInfo] = useState<User | null>(null);
  const [userRepos, setUserRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const options = {
      signal: controller.signal,
    };

    Promise.all([
      fetch(`https://api.github.com/users/${username}`, options),
      fetch(`https://api.github.com/users/${username}/repos`, options),
    ])
      .then(([infoResponse, reposResponse]) => {
        if (!infoResponse.ok)
          throw new Error("Failed to fetch GitHub user info.");

        if (!reposResponse.ok)
          throw new Error("Failed to fetch GitHub user repositories.");

        return Promise.all([infoResponse.json(), reposResponse.json()]);
      })
      .then(([infoData, reposData]) => {
        setUserInfo({
          username: infoData.name,
          avatar: infoData.avatar_url,
          bio: infoData.bio,
          followers: infoData.followers,
          following: infoData.following,
          location: infoData.location,
        });

        const repos: Repo[] = reposData.map((repo: any) => ({
          id: repo.id,
          name: repo.name,
          url: repo.html_url,
          description: repo.description,
          license: repo.license?.name,
          forks: repo.forks_count,
          stars: repo.stargazers_count,
          lastUpdated: formateLateUpdate(repo.updated_at),
        }));

        setUserRepos(repos);
      })
      .catch((error) => {
        if (error.name !== "AbortError") console.log(error);
      })
      .finally(() => setLoading(false));

    return () => {
      controller.abort();
    };
  }, [username]);

  return { userInfo, userRepos, loading };
};
