from rest_framework import generics, permissions, filters, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Sum
from django.utils.timezone import now
from datetime import datetime
from .models import Expense
from .serializers import ExpenseSerializer
from rest_framework.pagination import PageNumberPagination


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 50


# List + Create API View
class ExpenseListCreateView(generics.ListCreateAPIView):
    serializer_class = ExpenseSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['category', 'description']
    ordering_fields = ['date', 'amount']

    def get_queryset(self):
        queryset = Expense.objects.filter(user=self.request.user)

        # Filter by category
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category__icontains=category)

        # Filter by date range
        start_date = self.request.query_params.get('start_date')
        end_date = self.request.query_params.get('end_date')
        if start_date and end_date:
            queryset = queryset.filter(date__range=[start_date, end_date])

        return queryset.order_by('-date')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


# Summary API View
class ExpenseSummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        today = now().date()
        this_month = today.month
        this_year = today.year

        today_total = Expense.objects.filter(user=user, date=today).aggregate(Sum('amount'))['amount__sum'] or 0
        month_total = Expense.objects.filter(user=user, date__year=this_year, date__month=this_month).aggregate(Sum('amount'))['amount__sum'] or 0

        return Response({
            "today_total": today_total,
            "month_total": month_total,
        })


# Monthly Chart API View
class ExpenseMonthlyChartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        year = request.query_params.get('year', datetime.now().year)

        monthly_data = (
            Expense.objects
            .filter(user=user, date__year=year)
            .values('date__month')
            .annotate(total=Sum('amount'))
            .order_by('date__month')
        )

        chart_data = [{'month': item['date__month'], 'total': item['total']} for item in monthly_data]

        return Response(chart_data)


# ViewSet for router-based API
class ExpenseViewSet(viewsets.ModelViewSet):
    serializer_class = ExpenseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Expense.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
