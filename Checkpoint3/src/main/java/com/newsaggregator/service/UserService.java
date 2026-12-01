package com.newsaggregator.service;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.newsaggregator.model.dao.CategoryDAO;
import com.newsaggregator.model.dao.FavoriteDAO;
import com.newsaggregator.model.dao.NewsDAO;
import com.newsaggregator.model.dao.PreferenceDAO;
import com.newsaggregator.model.dao.ReadHistoryDAO;
import com.newsaggregator.model.dao.UserDAO;
import com.newsaggregator.model.dto.NewsIdRequest;
import com.newsaggregator.model.dto.PreferenceRequest;
import com.newsaggregator.model.dto.ReadHistoryResponse;
import com.newsaggregator.model.entities.Category;
import com.newsaggregator.model.entities.Favorite;
import com.newsaggregator.model.entities.News;
import com.newsaggregator.model.entities.Preference;
import com.newsaggregator.model.entities.ReadHistory;
import com.newsaggregator.model.entities.User;
import com.newsaggregator.service.exception.BusinessException;
import com.newsaggregator.service.exception.ResourceNotFoundException;

@Service
public class UserService {

    private final UserDAO userDAO;
    private final CategoryDAO categoryDAO;
    private final NewsDAO newsDAO;
    private final PreferenceDAO preferenceDAO;
    private final FavoriteDAO favoriteDAO;
    private final ReadHistoryDAO readHistoryDAO;

    public UserService(UserDAO userDAO, CategoryDAO categoryDAO, NewsDAO newsDAO,
            PreferenceDAO preferenceDAO, FavoriteDAO favoriteDAO, ReadHistoryDAO readHistoryDAO) {
        this.userDAO = userDAO;
        this.categoryDAO = categoryDAO;
        this.newsDAO = newsDAO;
        this.preferenceDAO = preferenceDAO;
        this.favoriteDAO = favoriteDAO;
        this.readHistoryDAO = readHistoryDAO;
    }

    public User findById(Long userId) {
        return userDAO.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
    }

    // Regra: usuário inativo não pode salvar preferências, favoritos nem histórico
    private User findActiveUser(Long userId) {
        User user = findById(userId);
        if (!user.isActive()) {
            throw new BusinessException("Usuário inativo não pode salvar preferências, favoritos nem histórico");
        }
        return user;
    }


    public List<Category> findPreferences(Long userId) {
        findById(userId);
        return preferenceDAO.findCategoriesByUserId(userId);
    }

    @Transactional
    public List<Category> savePreferences(Long userId, PreferenceRequest request) {
        User user = findActiveUser(userId);

        List<Category> categories = new ArrayList<>();
        for (Long categoryId : new LinkedHashSet<>(request.getCategoryIds())) {
            Category category = categoryDAO.findById(categoryId)
                .filter(Category::isActive)
                .orElseThrow(() -> new BusinessException("Categoria " + categoryId + " inexistente ou inativa"));
            categories.add(category);
        }

        preferenceDAO.deleteByUserId(userId);
        for (Category category : categories) {
            Preference preference = new Preference();
            preference.setUser(user);
            preference.setCategory(category);
            preferenceDAO.save(preference);
        }
        return categories;
    }

    public List<News> findFavorites(Long userId) {
        findById(userId);
        return favoriteDAO.findByUserId(userId).stream()
            .map(Favorite::getNews)
            .toList();
    }

    @Transactional
    public News addFavorite(Long userId, NewsIdRequest request) {
        User user = findActiveUser(userId);
        News news = newsDAO.findById(request.getNewsId())
            .orElseThrow(() -> new BusinessException("Notícia inexistente"));

        if (favoriteDAO.findByUserIdAndNewsId(userId, news.getId()).isPresent()) {
            throw new BusinessException("Esta notícia já está nos favoritos do usuário");
        }

        Favorite favorite = new Favorite();
        favorite.setUser(user);
        favorite.setNews(news);
        favoriteDAO.save(favorite);
        return news;
    }

    public void removeFavorite(Long userId, Long newsId) {
        findById(userId);
        Favorite favorite = favoriteDAO.findByUserIdAndNewsId(userId, newsId)
            .orElseThrow(() -> new ResourceNotFoundException("Favorito não encontrado"));
        favoriteDAO.delete(favorite.getId());
    }


    public List<ReadHistoryResponse> findHistory(Long userId) {
        findById(userId);
        return readHistoryDAO.findByUserId(userId).stream()
            .map(ReadHistoryResponse::new)
            .toList();
    }

    @Transactional
    public ReadHistoryResponse registerRead(Long userId, NewsIdRequest request) {
        User user = findActiveUser(userId);
        News news = newsDAO.findById(request.getNewsId())
            .orElseThrow(() -> new BusinessException("Notícia inexistente"));

        ReadHistory readHistory = new ReadHistory();
        readHistory.setUser(user);
        readHistory.setNews(news);
        readHistoryDAO.save(readHistory);
        return new ReadHistoryResponse(readHistory);
    }
}
