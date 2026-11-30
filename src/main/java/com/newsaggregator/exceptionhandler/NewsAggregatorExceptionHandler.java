package com.newsaggregator.exceptionhandler;

import java.util.ArrayList;
import java.util.List;

import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import com.newsaggregator.service.exception.BusinessException;
import com.newsaggregator.service.exception.ResourceNotFoundException;

import tools.jackson.databind.exc.UnrecognizedPropertyException;

@RestControllerAdvice
public class NewsAggregatorExceptionHandler {

    private final MessageSource messageSource;

    public NewsAggregatorExceptionHandler(MessageSource messageSource) {
        this.messageSource = messageSource;
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<List<ApiError>> handleNotReadable(HttpMessageNotReadableException ex) {
        String userMessage = message("request.invalid-body");
        if (ex.getCause() instanceof UnrecognizedPropertyException unknown) {
            userMessage = message("request.unknown-property", unknown.getPropertyName());
        }
        return badRequest(userMessage, ex.getMostSpecificCause().getMessage());
    }

    // Bean Validation (@NotBlank, @NotNull, @Size...) -> 400 com um erro por campo
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<List<ApiError>> handleNotValid(MethodArgumentNotValidException ex) {
        List<ApiError> errors = new ArrayList<>();
        for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
            String userMessage = fieldError.getDefaultMessage();
            if (fieldError.isBindingFailure()) {
                userMessage = message("validation.invalid-field", fieldError.getField());
            }
            String technicalDetail = fieldError.getObjectName() + "." + fieldError.getField()
                + " (" + fieldError.getCode() + ")";
            errors.add(new ApiError(userMessage, technicalDetail));
        }
        return ResponseEntity.badRequest().body(errors);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<List<ApiError>> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        return badRequest(message("request.invalid-parameter", ex.getName()), ex.getMessage());
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<List<ApiError>> handleNotFound(ResourceNotFoundException ex) {
        ApiError error = new ApiError(ex.getMessage(), ex.toString());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(List.of(error));
    }

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<List<ApiError>> handleBusiness(BusinessException ex) {
        return badRequest(ex.getMessage(), ex.toString());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<List<ApiError>> handleDataIntegrity(DataIntegrityViolationException ex) {
        return badRequest(message("resource.operation-not-allowed"), ex.getMostSpecificCause().getMessage());
    }

    private String message(String code, Object... args) {
        return messageSource.getMessage(code, args, LocaleContextHolder.getLocale());
    }

    private ResponseEntity<List<ApiError>> badRequest(String userMessage, String technicalDetail) {
        return ResponseEntity.badRequest().body(List.of(new ApiError(userMessage, technicalDetail)));
    }

    public static class ApiError {

        private final String userMessage;
        private final String technicalDetail;

        public ApiError(String userMessage, String technicalDetail) {
            this.userMessage = userMessage;
            this.technicalDetail = technicalDetail;
        }

        public String getUserMessage() {
            return userMessage;
        }

        public String getTechnicalDetail() {
            return technicalDetail;
        }
    }
}
