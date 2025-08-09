from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ExpenseListCreateView,
    ExpenseSummaryView,
    ExpenseMonthlyChartView,
    ExpenseViewSet
)

router = DefaultRouter()
router.register(r'expenses', ExpenseViewSet, basename='expense')

urlpatterns = [
    # Router-based API
    path('', include(router.urls)),

    # Direct path-based API
    path('expenses-list/', ExpenseListCreateView.as_view(), name='expense-list-create'),
    path('expenses/summary/', ExpenseSummaryView.as_view(), name='expense-summary'),
    path('expenses/monthly-chart/', ExpenseMonthlyChartView.as_view(), name='expense-monthly-chart'),
]
